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
        
        // Récupérer les seuils actifs depuis la base de données
        const thresholds = await Threshold.find({ isActive: true });
        const thresholdMap = {};
        thresholds.forEach(threshold => {
            thresholdMap[threshold.type] = {
                warning: threshold.warningValue,
                critical: threshold.criticalValue,
                unit: threshold.unit
            };
        });

        const animals = await Animal.find({ campaign: validCampaignId });
        const totalAnimals = animals.length;

        if (totalAnimals === 0) {
            return { campaignId, alerts };
        }

        // ===> ALERTE MORTALITÉ (avec seuils dynamiques)
        const deadAnimals = animals.filter(a => a.statut === "mort" || a.healthStatus === "deceased").length;
        const mortalityRate = (deadAnimals / totalAnimals) * 100;

        if (thresholdMap.mortality) {
            if (mortalityRate >= thresholdMap.mortality.critical) {
                alerts.push({
                    type: "mortality",
                    level: "critical",
                    message: `Taux de mortalité critique : ${mortalityRate.toFixed(2)}% (seuil: ${thresholdMap.mortality.critical}%)`
                });
            } else if (mortalityRate >= thresholdMap.mortality.warning) {
                alerts.push({
                    type: "mortality",
                    level: "warning",
                    message: `Taux de mortalité élevé : ${mortalityRate.toFixed(2)}% (seuil: ${thresholdMap.mortality.warning}%)`
                });
            }
        }

    // ===> ALERTE PERTE DE POIDS (avec seuils dynamiques)
        let weightLossCount = 0;
        animals.forEach(animal => {
            if (animal.growthHistory && animal.growthHistory.length >= 2) {
                const last = animal.growthHistory[animal.growthHistory.length - 1].weight;
                const previous = animal.growthHistory[animal.growthHistory.length - 2].weight;

                if (previous > 0) {
                    const lossPercent = ((previous - last) / previous) * 100;
                    if (lossPercent >= 15) { // Seuil par défaut si non défini
                        weightLossCount++;
                    }
                }
            }
        });

        const weightLossRate = (weightLossCount / totalAnimals) * 100;
        
        if (thresholdMap.weight_loss) {
            if (weightLossRate >= thresholdMap.weight_loss.critical) {
                alerts.push({
                    type: "weight_loss",
                    level: "critical",
                    message: `Perte de poids critique : ${weightLossRate.toFixed(2)}% des animaux (seuil: ${thresholdMap.weight_loss.critical}%)`
                });
            } else if (weightLossRate >= thresholdMap.weight_loss.warning) {
                alerts.push({
                    type: "weight_loss",
                    level: "warning",
                    message: `Perte de poids anormale : ${weightLossRate.toFixed(2)}% des animaux (seuil: ${thresholdMap.weight_loss.warning}%)`
                });
            }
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
                    level: "critical",
                    message: `Alerte sanitaire : ${medicationMap[medName]} prescriptions de ${medName} en 72h.`
                });
            }
        }

        // ===> ALERTE STOCK (avec seuils dynamiques)
        const Feed = require("../models/Feed.js");
        const feeds = await Feed.find({ campaign: validCampaignId });
        
        if (thresholdMap.stock && feeds.length > 0) {
            const lowStockFeeds = feeds.filter(feed => {
                if (feed.stock && feed.minStock) {
                    const stockPercentage = (feed.stock / feed.minStock) * 100;
                    return stockPercentage <= thresholdMap.stock.warning;
                }
                return false;
            });

            if (lowStockFeeds.length > 0) {
                const criticalStockFeeds = lowStockFeeds.filter(feed => {
                    if (feed.stock && feed.minStock) {
                        const stockPercentage = (feed.stock / feed.minStock) * 100;
                        return stockPercentage <= thresholdMap.stock.critical;
                    }
                    return false;
                });

                if (criticalStockFeeds.length > 0) {
                    alerts.push({
                        type: "stock",
                        level: "critical",
                        message: `Stock critique : ${criticalStockFeeds.length} aliments en dessous du seuil critique`
                    });
                } else if (lowStockFeeds.length > 0) {
                    alerts.push({
                        type: "stock",
                        level: "warning",
                        message: `Stock bas : ${lowStockFeeds.length} aliments en dessous du seuil d'avertissement`
                    });
                }
            }
        }

        // ===> ALERTE BUDGET (avec seuils dynamiques)
        const Transaction = require("../models/Transaction.js");
        const campaign = await Campaign.findById(validCampaignId);
        
        if (thresholdMap.budget && campaign && campaign.budget) {
            const transactions = await Transaction.find({
                campaign: validCampaignId,
                type: 'expense'
            });
            
            const totalExpenses = transactions.reduce((sum, t) => sum + (t.amount || 0), 0);
            const budgetUsagePercentage = (totalExpenses / campaign.budget) * 100;

            if (budgetUsagePercentage >= thresholdMap.budget.critical) {
                alerts.push({
                    type: "budget",
                    level: "critical",
                    message: `Budget critique : ${budgetUsagePercentage.toFixed(1)}% utilisé (seuil: ${thresholdMap.budget.critical}%)`
                });
            } else if (budgetUsagePercentage >= thresholdMap.budget.warning) {
                alerts.push({
                    type: "budget",
                    level: "warning",
                    message: `Budget élevé : ${budgetUsagePercentage.toFixed(1)}% utilisé (seuil: ${thresholdMap.budget.warning}%)`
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
