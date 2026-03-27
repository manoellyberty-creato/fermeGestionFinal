import {
    createCampaign,
    getCampaignById,
    getCampaignFullDetails,
    getManagerCampaigns,
    getCampaigns,
    getCampaignsByCategory,
    getCampaignsByDepartment,
    updateCampaign,
    deleteCampaign,
    assignVeterinarianToCampaign,
    assignAgentToCampaign,
    assignManagerToCampaign,
    assignComptableToCampaign,
    unassignAgentFromCampaign
} from "../services/campaign.service.js";

// ===> Création d'une campagne
export async function createCampaignController(req, res) {
    try {
        const data = req.body;
        const userId = req.user.id;
        const campaign = await createCampaign(data, userId);
        res.status(201).json(campaign);
    } catch (error) {
        res.status(error.statusCode || 500).json({ message: error.message });
    }
}

// ===> Récupération d'une campagne par id
export async function getCampaignByIdController(req, res) {
    try {
        const campaignId = req.params.campaignId;
        const campaign = await getCampaignById(campaignId);

        if (!campaign) {
            return res.status(404).json({ message: "Campagne introuvable" });
        }

        // Vérification des droits pour les agents
        if (req.user.role === 'agent') {
            const isAssigned = campaign.assignedAgents.some(
                (agent) => agent.userId._id.toString() === req.user.id.toString()
            );
            
            // On vérifie aussi si l'agent est dans le département de la campagne
            const assignedDepts = req.user.departments || [];
            const isDeptMatch = campaign.department && assignedDepts.some(id => id.toString() === campaign.department._id.toString());

            if (!isAssigned && !isDeptMatch) {
                return res.status(403).json({ message: "Vous n'avez pas accès à cette campagne" });
            }
        }

        res.status(200).json(campaign);
    } catch (error) {
        res.status(error.statusCode || 500).json({ message: error.message });
    }
}

// ===> Récupération des détails complets
export async function getCampaignFullDetailsController(req, res) {
    try {
        const details = await getCampaignFullDetails(req.params.campaignId);
        res.status(200).json(details);
    } catch (error) {
        res.status(error.statusCode || 500).json({ message: error.message });
    }
}

// ===> Récupération de toutes les campagnes d'un manager (AVEC PAGINATION)
export async function getManagerCampaignsController(req, res) {
    try {
        const { page, limit } = req.query;
        const managerId = req.params.managerId;
        const campaigns = await getManagerCampaigns(
            managerId,
            parseInt(page) || 1,
            parseInt(limit) || 10
        );
        res.status(200).json(campaigns);
    } catch (error) {
        res.status(error.statusCode || 500).json({ message: error.message });
    }
}

// ===> Récupération de toutes les campagnes (AVEC PAGINATION)
export async function getCampaignsController(req, res) {
    try {
        const { page, limit, category, department, search, status, startDate, endDate, species } = req.query;
        const campaigns = await getCampaigns(
            parseInt(page) || 1,
            parseInt(limit) || 10,
            category || null,
            department || null,
            search || null,
            req.user, // Passer l'utilisateur connecté
            status || null,
            startDate || null,
            endDate || null,
            species || null
        );
        res.status(200).json(campaigns);
    } catch (error) {
        res.status(error.statusCode || 500).json({ message: error.message });
    }
}

// ===> Récupération des campagnes par catégorie (AVEC PAGINATION)
export async function getCampaignsByCategoryController(req, res) {
    try {
        const { page, limit } = req.query;
        const categoryId = req.params.categoryId;
        const campaigns = await getCampaignsByCategory(
            categoryId,
            parseInt(page) || 1,
            parseInt(limit) || 10
        );
        res.status(200).json(campaigns);
    } catch (error) {
        res.status(error.statusCode || 500).json({ message: error.message });
    }
}

// ===> Récupération des campagnes par département (AVEC PAGINATION)
export async function getCampaignsByDepartmentController(req, res, next) {
    try {
        const { page, limit } = req.query;
        const department = req.params.department;
        const campaigns = await getCampaignsByDepartment(
            department,
            parseInt(page) || 1,
            parseInt(limit) || 10
        );
        res.status(200).json(campaigns);
    } catch (error) {
        res.status(error.statusCode || 500).json({ message: error.message });
    }
}

// ===> Modification d'une campagne
export async function updateCampaignController(req, res, next) {
    try {
        const data = req.body;
        const campaignId = req.params.campaignId;
        const campaign = await updateCampaign(campaignId, data);
        res.status(200).json(campaign);
    } catch (error) {
        res.status(error.statusCode || 500).json({ message: error.message });
    }
}

// ===> Suppression d'une campagne
export async function deleteCampaignController(req, res, next) {
    try {
        const campaignId = req.params.campaignId;
        const result = await deleteCampaign(campaignId);
        res.status(200).json(result);
    } catch (error) {
        res.status(error.statusCode || 500).json({ message: error.message });
    }
}

// ===> Assignation d'un agent à une campagne
export async function assignAgentToCampaignController(req, res, next) {
    try {
        const { campaignId, userId } = req.params;
        const result = await assignAgentToCampaign(campaignId, userId);
        res.status(200).json(result);
    } catch (error) {
        res.status(error.statusCode || 500).json({ message: error.message });
    }
}

// ===> Assignation d'un vétérinaire à une campagne
export async function assignVeterinarianToCampaignController(req, res, next) {
    try {
        const { campaignId, userId } = req.params;
        const result = await assignVeterinarianToCampaign(campaignId, userId);
        res.status(200).json(result);
    } catch (error) {
        res.status(error.statusCode || 500).json({ message: error.message });
    }
}

// ===> Assignation d'un manager à une campagne
export async function assignManagerToCampaignController(req, res, next) {
    try {
        const { campaignId, userId } = req.params;
        const result = await assignManagerToCampaign(campaignId, userId);
        res.status(200).json(result);
    } catch (error) {
        res.status(error.statusCode || 500).json({ message: error.message });
    }
}

// ===> Assignation d'un comptable à une campagne
export async function assignComptableToCampaignController(req, res, next) {
    try {
        const { campaignId, userId } = req.params;
        const result = await assignComptableToCampaign(campaignId, userId);
        res.status(200).json(result);
    } catch (error) {
        res.status(error.statusCode || 500).json({ message: error.message });
    }
}

// ===> Désassignation d'un membre d'une campagne
export async function unassignAgentFromCampaignController(req, res, next) {
    try {
        const { campaignId, userId } = req.params;
        const result = await unassignAgentFromCampaign(campaignId, userId);
        res.status(200).json(result);
    } catch (error) {
        res.status(error.statusCode || 500).json({ message: error.message });
    }
}
