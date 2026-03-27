import mongoose from "mongoose";
import Animal from "../models/Animal.js";
import Campaign from "../models/Campaign.js";
import Prescription from "../models/Prescription.js";
import Alert from "../models/Alert.js";
import Threshold from "../models/Threshold.js";
import User from "../models/User.js";

class AlertService {
    // Récupérer toutes les alertes
    async getAllAlerts(filters = {}, user = null) {
        try {
            const query = {};
            
            // Filtres par type, statut, campagne, département
            if (filters.type) query.type = filters.type;
            if (filters.status) query.status = filters.status;
            if (filters.campaignId) query.campaignId = filters.campaignId;
            if (filters.department) query.department = filters.department;
            if (filters.urgency) query.urgency = filters.urgency;

            // Filtrage par rôle
            if (user && user.role === 'agent') {
                // Un agent ne voit que les alertes de ses campagnes ou départements
                const campaigns = await Campaign.find({
                    'assignedAgents.userId': user.id
                }).distinct('_id');
                
                const assignedDepts = user.departments || [];

                query.$or = [
                    { campaignId: { $in: campaigns } },
                    { department: { $in: assignedDepts } }
                ];
            }
            
            // Tri par urgence (critical > high > medium > low) et date
            const urgencyOrder = { critical: 0, high: 1, medium: 2, low: 3 };
            
            const alerts = await Alert.find(query)
                .populate("assignedTo", "name role")
                .populate("department", "name")
                .populate("resolvedBy", "name")
                .sort({ createdAt: -1 });

            // Tri personnalisé par urgence
            return alerts.sort((a, b) => {
                if (urgencyOrder[a.urgency] !== urgencyOrder[b.urgency]) {
                    return urgencyOrder[a.urgency] - urgencyOrder[b.urgency];
                }
                return b.createdAt - a.createdAt;
            });
        } catch (error) {
            throw new Error(`Erreur lors de la récupération des alertes: ${error.message}`);
        }
    }

    // Assigner une alerte à un utilisateur
    async assignAlert(alertId, userId) {
        try {
            const user = await User.findById(userId);
            if (!user) throw new Error("Utilisateur introuvable");

            const alert = await Alert.findByIdAndUpdate(
                alertId,
                { 
                    assignedTo: userId,
                    status: "in_progress" 
                },
                { new: true }
            ).populate("assignedTo", "name role");

            if (!alert) throw new Error("Alerte introuvable");
            return alert;
        } catch (error) {
            throw new Error(`Erreur lors de l'assignation: ${error.message}`);
        }
    }

    // Gérer les seuils d'alerte
    async getThresholds() {
        return await Threshold.find();
    }

    async updateThreshold(type, data) {
        try {
            return await Threshold.findOneAndUpdate(
                { type },
                { $set: data },
                { new: true, upsert: true }
            );
        } catch (error) {
            throw new Error(`Erreur lors de la mise à jour du seuil: ${error.message}`);
        }
    }

    // Résoudre une alerte
    async resolveAlert(id, userId) {
        try {
            const alert = await Alert.findByIdAndUpdate(
                id,
                {
                    status: 'resolved',
                    resolvedBy: userId,
                    resolvedAt: new Date()
                },
                { new: true }
            ).populate("resolvedBy", "name");
            
            if (!alert) throw new Error('Alerte non trouvée');
            return alert;
        } catch (error) {
            throw new Error(`Erreur lors de la résolution: ${error.message}`);
        }
    }

    // Supprimer une alerte
    async deleteAlert(id) {
        try {
            const alert = await Alert.findByIdAndDelete(id);
            if (!alert) throw new Error('Alerte non trouvée');
            return alert;
        } catch (error) {
            throw new Error(`Erreur: ${error.message}`);
        }
    }

    // Générer des alertes automatiques pour une campagne
    async generateAutomatedAlerts(campaignId) {
        const alerts = [];
        if (!mongoose.Types.ObjectId.isValid(campaignId)) {
            return { campaignId, alerts, error: "ID de campagne invalide" };
        }
        const validCampaignId = new mongoose.Types.ObjectId(campaignId);
        const animals = await Animal.find({ campaign: validCampaignId });
    const totalAnimals = animals.length;

    if (totalAnimals === 0) {
        return { campaignId, alerts };
    }

    // ===> ALERTE MORTALITÉ
    const deadAnimals = animals.filter(a => a.status === "mort").length;
    const mortalityRate = (deadAnimals / totalAnimals) * 100;

    if (mortalityRate >= 10) {
        alerts.push({
            type: "mortality",
            level: "danger",
            message: `Taux de mortalité élevé (${mortalityRate.toFixed(2)}%)`
        });
    }

    // ===> ALERTE PERTE DE POIDS
    let weightLossCount = 0;
    animals.forEach(animal => {
        if (animal.growthHistory && animal.growthHistory.length >= 2) {
            const last = animal.growthHistory[animal.growthHistory.length - 1].weight;
            const previous = animal.growthHistory[animal.growthHistory.length - 2].weight;

            if (previous > 0) {
                const lossPercent = ((previous - last) / previous) * 100;
                if (lossPercent >= 15) {
                    weightLossCount++;
                }
            }
        }
    });

    const weightLossRate = (weightLossCount / totalAnimals) * 100;
    if (weightLossRate >= 20) {
        alerts.push({
            type: "weight_loss",
            level: "warning",
            message: `Perte de poids anormale sur ${weightLossRate.toFixed(2)}% des animaux`
        });
    }

    // ===> ALERTE MALADIE CONTAGIEUSE (Dernières 72h)
    const recentPrescriptions = await Prescription.find({
        campaignId: validCampaignId,
        createdAt: {
            $gte: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000)
        }
    });

    const medicationMap = {};
    recentPrescriptions.forEach(p => {
        const medName = p.medication?.name || "Médicament inconnu";
        medicationMap[medName] = (medicationMap[medName] || 0) + 1;
    });

    for (const medName in medicationMap) {
        if (medicationMap[medName] >= 5) {
            alerts.push({
                type: "disease",
                level: "danger",
                message: `Alerte sanitaire : ${medicationMap[medName]} prescriptions de ${medName} en 72h.`
            });
        }
    }

    return {
        campaignId,
        alerts,
        generatedAt: new Date()
    };
}
}

export default new AlertService();
