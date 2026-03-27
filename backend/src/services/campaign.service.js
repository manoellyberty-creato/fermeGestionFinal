import Campaign from "../models/Campaign.js";
import Category from "../models/Category.js";
import User from "../models/User.js";
import Animal from "../models/Animal.js";
import Department from "../models/Department.js";
import FeedConsumption from "../models/FeedConsumption.js";
import Prescription from "../models/Prescription.js";
import Transaction from "../models/Transaction.js";
import mongoose from "mongoose";
import qrCodeService from "../services/qrCode.service.js";

// ===> Création d'une campagne (Avec Transaction pour la sécurité des données)
export async function createCampaign(data, userId) {
    const {
        name,
        categoryId,
        department,
        startDate,
        expectedEndDate,
        goal,
        budget,
        goalMetrics,
        speciesCategories,
        assignedAgents // Ajout des agents assignés lors de la création
    } = data;

    // Validation des champs
    if (!name || !categoryId || !startDate || !expectedEndDate ||
        !goal || budget == null || !department || !Array.isArray(speciesCategories) || speciesCategories.length === 0) {
        const error = new Error("Tous les champs requis ne sont pas fournis");
        error.statusCode = 400;
        throw error;
    }

    const session = await mongoose.startSession();
    session.startTransaction();

    try {
        // 1. Vérification du département
        const existingDepartment = await Department.findById(department);
        if (!existingDepartment) {
            const error = new Error("Le département n'existe pas");
            error.statusCode = 404;
            throw error;
        }

        // 2. Création de la campagne
        const [campaign] = await Campaign.create([{
            name,
            categoryId,
            department,
            managerId: userId,
            startDate,
            expectedEndDate,
            goal,
            budget,
            goalMetrics,
            speciesCategories: speciesCategories.map(sc => ({
                name: sc.name.trim(),
                animalCount: Number(sc.animalCount),
                generatedCount: Number(sc.animalCount) 
            })),
            assignedAgents: Array.isArray(assignedAgents) ? assignedAgents : [] // On enregistre les agents si fournis
        }], { session });

        // 3. Génération des animaux
        const animals = [];
        for (const cat of campaign.speciesCategories) {
            for (let i = 1; i <= cat.animalCount; i++) {
                const tagNumber = `${cat.name.replace(/\s+/g, '_').toUpperCase()}_${Date.now()}_${i}_${Math.random().toString(36).substring(2, 8)}`;
                
                const qrCode = await qrCodeService.generateCustomQRCode({
                    campaignId: campaign._id.toString(),
                    category: cat.name,
                    tagNumber,
                    generatedAt: new Date().toISOString()
                });

                animals.push({
                    campaign: campaign._id,
                    department: campaign.department, // Ajout du département requis
                    nom: `${cat.name} #${i}`,
                    espece: cat.name,
                    tagNumber,
                    qrCode,
                    weight: Math.round((Math.random() * 15 + 5) * 100) / 100,
                    currentWeight: Math.round((Math.random() * 15 + 5) * 100) / 100,
                    dateOfBirth: new Date(),
                    statut: 'En forme'
                });
            }
        }

        if (animals.length > 0) {
            await Animal.insertMany(animals, { session });
        }

        await session.commitTransaction();
        session.endSession();

        // Retourner la campagne complète
        return await Campaign.findById(campaign._id)
            .populate('categoryId department assignedAgents.userId');

    } catch (error) {
        await session.abortTransaction();
        session.endSession();
        throw error;
    }
}

// ===> Récupération d'une campagne par id
export async function getCampaignbyId(campaignId) {
    const campaign = await Campaign.findById(campaignId)
        .populate("categoryId department assignedAgents.userId");
    
    if (!campaign) {
        const error = new Error("La campagne n'existe pas");
        error.statusCode = 404;
        throw error;
    }

    const animals = await Animal.find({ campaign: campaign._id });
    const result = campaign.toObject();
    result.animals = animals;

    return result;
}

// ===> Récupération d'une campagne par son ID
export async function getCampaignById(id) {
    return await Campaign.findById(id).populate("categoryId department assignedAgents.userId managerId");
}

// ===> Récupération des détails complets d'une campagne
export async function getCampaignFullDetails(campaignId) {
    const campaign = await Campaign.findById(campaignId)
        .populate("categoryId department assignedAgents.userId managerId");
    
    if (!campaign) {
        throw Object.assign(new Error("Campagne introuvable"), { statusCode: 404 });
    }

    const animals = await Animal.find({ campaign: campaignId });
    const prescriptions = await Prescription.find({ campaign: campaignId })
        .populate("animal veterinarian prescribedProducts.product");
    const consumptions = await FeedConsumption.find({ campaign: campaignId })
        .populate("feed distributedBy");
    const transactions = await Transaction.find({ campaign: campaignId })
        .populate("createdBy");

    // Calcul de la courbe de croissance moyenne
    const growthData = animals.reduce((acc, animal) => {
        if (animal.growthHistory) {
            animal.growthHistory.forEach(entry => {
                const date = entry.date.toISOString().split('T')[0];
                if (!acc[date]) acc[date] = { date, weight: 0, count: 0 };
                acc[date].weight += entry.weight;
                acc[date].count += 1;
            });
        }
        return acc;
    }, {});

    const averageGrowth = Object.values(growthData).map(d => ({
        date: d.date,
        averageWeight: Math.round((d.weight / d.count) * 100) / 100
    })).sort((a, b) => new Date(a.date) - new Date(b.date));

    return {
        campaign,
        animals,
        prescriptions,
        consumptions,
        transactions,
        averageGrowth
    };
}

// ===> Désassigner un membre
export async function unassignAgentFromCampaign(campaignId, userId) {
    const campaign = await Campaign.findById(campaignId);
    if (!campaign) {
        const error = new Error("La campagne n'existe pas");
        error.statusCode = 404;
        throw error;
    }

    const assignmentIndex = campaign.assignedAgents.findIndex(
        (a) => a.userId.toString() === userId.toString()
    );

    if (assignmentIndex === -1) {
        const error = new Error("Aucun membre assigné avec cet userId");
        error.statusCode = 404;
        throw error;
    }

    campaign.assignedAgents.splice(assignmentIndex, 1);
    await campaign.save();

    return campaign;
}

// ===> Liste des campagnes d'un manager
export async function getManagerCampaigns(managerId, page = 1, limit = 10) {
    return await Campaign.find({ managerId })
        .populate("categoryId department assignedAgents.userId")
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit);
}

// ===> Récupération de toutes les campagnes (AVEC PAGINATION & POPULATE)
export async function getCampaigns(page = 1, limit = 10, categoryId = null, department = null, search = null, user = null, status = null, startDate = null, endDate = null, species = null) {
    const query = {};

    // Si l'utilisateur est un agent, on ne récupère que les campagnes auxquelles il est assigné
    // OU les campagnes dans les départements assignés à l'agent
    if (user && user.role === 'agent') {
        const assignedDepts = user.departments || [];
        query.$or = [
            { 'assignedAgents.userId': user.id },
            { department: { $in: assignedDepts } }
        ];
    }

    if (species) {
        query['speciesCategories.name'] = { $regex: species, $options: 'i' };
    }

    if (categoryId) {
        if (mongoose.Types.ObjectId.isValid(categoryId)) {
            query.categoryId = categoryId;
        } else {
            const categoryByName = await Category.findOne({ name: categoryId });
            if (categoryByName) query.categoryId = categoryByName._id;
            else return [];
        }
    }

    if (department) {
        if (mongoose.Types.ObjectId.isValid(department)) {
            query.department = department;
        } else {
            const dept = await Department.findOne({ name: department });
            if (dept) query.department = dept._id;
            else return [];
        }
    }

    if (status) {
        query.status = status;
    }

    if (startDate || endDate) {
        query.startDate = {};
        if (startDate) query.startDate.$gte = new Date(startDate);
        if (endDate) query.startDate.$lte = new Date(endDate);
    }

    if (search) {
        query.name = { $regex: search, $options: 'i' };
    }

    const campaigns = await Campaign.find(query)
        .populate("categoryId department assignedAgents.userId")
        .sort({ startDate: -1 })
        .skip((page - 1) * limit)
        .limit(limit);

    // Enrichir avec les indicateurs rapides
    const results = await Promise.all(campaigns.map(async (camp) => {
        const totalAnimals = await Animal.countDocuments({ campaign: camp._id });
        const deadAnimals = await Animal.countDocuments({ campaign: camp._id, healthStatus: 'dead' });
        
        return {
            ...camp.toObject(),
            animalsCount: totalAnimals,
            deadAnimalsCount: deadAnimals,
            mortalityRate: totalAnimals > 0 ? (deadAnimals / totalAnimals) * 100 : 0
        };
    }));

    return results;
}

// ===> Récupération des campagnes par catégorie (AVEC PAGINATION)
export async function getCampaignsByCategory(categoryId, page = 1, limit = 10) {
    try {
        const validCategoryId = new mongoose.Types.ObjectId(categoryId);
        const campaigns = await Campaign.find({ categoryId: validCategoryId })
            .populate("department")
            .populate("categoryId")
            .sort({ createdAt: -1 })
            .skip((page - 1) * limit)
            .limit(limit);
        return campaigns;
    } catch (error) {
        console.error("Erreur getCampaignsByCategory:", error);
        throw error;
    }
}

// ===> Récupération des campagnes par département (AVEC PAGINATION)
export async function getCampaignsByDepartment(department, page = 1, limit = 10) {
    try {
        let departmentId = null;
        if (mongoose.Types.ObjectId.isValid(department)) {
            departmentId = department;
        } else {
            const dept = await Department.findOne({ name: department });
            if (!dept) return [];
            departmentId = dept._id;
        }

        const campaigns = await Campaign.find({ department: departmentId })
            .populate("categoryId")
            .populate("department")
            .populate("assignedAgents.userId")
            .sort({ createdAt: -1 })
            .skip((page - 1) * limit)
            .limit(limit);

        return campaigns;
    } catch (error) {
        console.error("Erreur getCampaignsByDepartment:", error);
        throw error;
    }
}

// ===> Modification d'une campagne
export async function updateCampaign(campaignId, data) {
    const {
        name,
        categoryId,
        startDate,
        expectedEndDate,
        budget,
        status,
        actualEndDate
    } = data;

    if (name && name.length < 3) throw Object.assign(new Error("Nom trop court"), { statusCode: 400 });

    if (status && !Object.values(CAMPAIGN_STATUS).includes(status)) {
        throw Object.assign(new Error("Statut invalide"), { statusCode: 400 });
    }

    // === Vérification de la catégorie
    if (categoryId) {
        const category = await Category.findById(categoryId);
        if (!category) {
            const error = new Error("La catégorie n'existe pas");
            error.statusCode = 404;
            throw error;
        }
    }

    // === Vérification de dates
    if (startDate && expectedEndDate) {
        const start = new Date(startDate);
        const end = new Date(expectedEndDate);

        if (start >= end) {
            const error = new Error("La date de début doit être avant la fin");
            error.statusCode = 400;
            throw error;
        }
    }

    // === Vérification du budget
    if (budget !== undefined && (typeof budget !== "number" || budget < 0)) {
        const error = new Error("Budget invalide");
        error.statusCode = 400;
        throw error;
    }

    // === Mise à jour
    const campaign = await Campaign.findByIdAndUpdate(
        campaignId,
        data,
        { new: true, runValidators: true }
    );

    if (!campaign) throw Object.assign(new Error("Campagne introuvable"), { statusCode: 404 });

    return campaign;
}

// ===> Suppression
export async function deleteCampaign(campaignId) {
    const campaign = await Campaign.findById(campaignId);
    if (!campaign) throw Object.assign(new Error("Campagne introuvable"), { statusCode: 404 });

    const animalsCount = await Animal.countDocuments({ campaign: campaignId });
    if (animalsCount > 0) {
        throw Object.assign(new Error("Impossible de supprimer : des animaux sont liés"), { statusCode: 400 });
    }

    await Campaign.findByIdAndDelete(campaignId);
    return { message: "Campagne supprimée avec succès" };
}

// ===> Fonctions d'assignation (Mutualisées pour la propreté)
async function assignRoleToCampaign(campaignId, userId, roleName) {
    const campaign = await Campaign.findById(campaignId);
    if (!campaign) throw Object.assign(new Error("Campagne introuvable"), { statusCode: 404 });

    const alreadyAssigned = campaign.assignedAgents.some(a => a.userId.toString() === userId.toString());
    if (alreadyAssigned) throw Object.assign(new Error(`Cet utilisateur est déjà assigné`), { statusCode: 400 });

    const user = await User.findById(userId);
    if (!user || user.role !== roleName) {
        throw Object.assign(new Error(`Utilisateur invalide pour le rôle ${roleName}`), { statusCode: 400 });
    }

    campaign.assignedAgents.push({ userId, role: roleName, assignedAt: Date.now() });
    await campaign.save();
    return campaign.assignedAgents;
}

// ===> Assignation d'un agent à une campagne
export async function assignAgentToCampaign(campaignId, userId) {
    const campaign = await Campaign.findById(campaignId);
    if (!campaign) {
        const error = new Error("La campagne n'existe pas");
        error.statusCode = 404;
        throw error;
    }
    const alreadyAssigned = campaign.assignedAgents.some(
        a => a.userId.toString() === userId.toString()
    );
    if (alreadyAssigned) {
        const error = new Error("Cet agent est déjà assigné à cette campagne");
        error.statusCode = 400;
        throw error;
    }

    const agent = await User.findById(userId);
    if (!agent) {
        const error = new Error("L'agent n'existe pas");
        error.statusCode = 404;
        throw error;
    }

    if (agent.role !== "agent") {
        const error = new Error("L'utilisateur n'est pas un agent");
        error.statusCode = 403;
        throw error;
    }

    if (!agent.isActive) {
        const error = new Error("Cet agent n'est pas disponible actuellement");
        error.statusCode = 400;
        throw error;
    }

    // agent.isActive = false;
    // await agent.save();

    campaign.assignedAgents.push({
        userId: userId,
        assignedAt: Date.now(),
        role: "agent"
    });

    await campaign.save();
    return campaign.assignedAgents;
}

// ===> Assignation d'un vétérinaire à une campagne
export async function assignVeterinarianToCampaign(campaignId, userId) {
    const campaign = await Campaign.findById(campaignId);
    if (!campaign) {
        const error = new Error("La campagne n'existe pas");
        error.statusCode = 404;
        throw error;
    }

    const alreadyAssigned = campaign.assignedAgents.some(
        a => a.userId.toString() === userId.toString()
    );
    if (alreadyAssigned) {
        const error = new Error("Ce vétérinaire est déjà assigné à cette campagne");
        error.statusCode = 400;
        throw error;
    }

    const veterinarian = await User.findById(userId);
    if (!veterinarian) {
        const error = new Error("L'utilisateur n'existe pas");
        error.statusCode = 404;
        throw error;
    }

    if (veterinarian.role !== "veterinaire") {
        const error = new Error("L'utilisateur n'est pas un vétérinaire");
        error.statusCode = 403;
        throw error;
    }

    if (!veterinarian.isActive) {
        const error = new Error("Ce vétérinaire n'est pas disponible actuellement");
        error.statusCode = 400;
        throw error;
    }
    veterinarian.isActive = false;
    await veterinarian.save();

    campaign.assignedAgents.push({
        userId: userId,
        assignedAt: Date.now(),
        role: "veterinaire"
    });
    await campaign.save();
    return campaign.assignedAgents;
}

// ===> Assignation d'un comptable à une campagne
export async function assignComptableToCampaign(campaignId, userId) {
    const campaign = await Campaign.findById(campaignId);
    if (!campaign) {
        const error = new Error("La campagne n'existe pas");
        error.statusCode = 404;
        throw error;
    }

    const alreadyAssigned = campaign.assignedAgents.some(
        a => a.userId.toString() === userId.toString()
    );
    if (alreadyAssigned) {
        const error = new Error("Ce comptable est déjà assigné à cette campagne");
        error.statusCode = 400;
        throw error;
    }

    const comptable = await User.findById(userId);
    if (!comptable) {
        const error = new Error("L'utilisateur n'existe pas");
        error.statusCode = 404;
        throw error;
    }

    if (comptable.role !== "comptable") {
        const error = new Error("L'utilisateur n'est pas un comptable");
        error.statusCode = 403;
        throw error;
    }

    if (!comptable.isActive) {
        const error = new Error("Ce comptable n'est pas disponible");
        error.statusCode = 400;
        throw error;
    }

    // comptable.isActive = false;
    // await comptable.save();

    campaign.assignedAgents.push({
        userId: userId,
        assignedAt: Date.now(),
        role: "comptable"
    });

    await campaign.save();
    return campaign.assignedAgents;
}

// ===> Assignation d'un manager à une campagne
export async function assignManagerToCampaign(campaignId, userId) {
    const campaign = await Campaign.findById(campaignId);
    if (!campaign) throw Object.assign(new Error("Campagne introuvable"), { statusCode: 404 });

    const user = await User.findById(userId);
    if (!user || user.role !== "manager") {
        throw Object.assign(new Error("L'utilisateur n'est pas un manager valide"), { statusCode: 400 });
    }

    campaign.managerId = userId;
    await campaign.save();
    return campaign;
}