import Campaign from '../models/Campaign.js';
import Animal from '../models/Animal.js';
import Transaction from '../models/Transaction.js';
import Feed from '../models/Feed.js';
import Alert from '../models/Alert.js';
import User from '../models/User.js';
import Threshold from '../models/Threshold.js';
import * as alertService from '../services/alert.service.js';

export const getDashboardKPIs = async (req, res, next) => {
    try {
        console.log('🔍 Dashboard KPIs - Récupération des données...');
        
        // Récupérer toutes les données nécessaires
        const [campaigns, animals, feeds, alerts, users, transactions] = await Promise.all([
            Campaign.find().populate('department', 'name').lean(),
            Animal.find().populate('campaign', 'name').lean(),
            Feed.find().lean(),
            Alert.find().sort({ createdAt: -1 }).lean(),
            User.find().lean(),
            Transaction.find().populate('campaign', 'name').lean()
        ]);

        console.log(`📊 Données récupérées:`);
        console.log(`- Campagnes totales: ${campaigns.length}`);
        console.log(`- Campagnes actives: ${campaigns.filter(c => c.status === 'active').length}`);
        console.log(`- Animaux: ${animals.length}`);
        console.log(`- Transactions: ${transactions.length}`);

        // Calculer les KPIs principaux
        const totalAnimals = animals.length;
        const activeCampaigns = campaigns.filter(c => c.status === 'active').length;
        const totalCampaigns = campaigns.length;
        
        // Calculer le ROI global
        const incomeTransactions = transactions.filter(t => t.type === 'income');
        const expenseTransactions = transactions.filter(t => t.type === 'expense');
        
        const totalRevenue = incomeTransactions.reduce((sum, t) => sum + (t.amount || 0), 0);
        const totalExpenses = expenseTransactions.reduce((sum, t) => sum + (t.amount || 0), 0);
        
        const roi = totalExpenses > 0 ? ((totalRevenue - totalExpenses) / totalExpenses) * 100 : 0;
        
        // Calculer le taux de mortalité
        const deadAnimals = animals.filter(a => a.statut === 'deceased' || a.healthStatus === 'deceased').length;
        const mortalityRate = totalAnimals > 0 ? (deadAnimals / totalAnimals) * 100 : 0;
        
        // Calculer la valeur totale du stock
        const totalStockValue = feeds.reduce((sum, feed) => 
            sum + ((feed.stock || 0) * (feed.unitPrice || 0)), 0
        );
        
        // Calculer le budget total et utilisé
        const totalBudget = campaigns.reduce((sum, c) => sum + (c.budget || 0), 0);
        const usedBudget = totalExpenses; // Approximation: les dépenses = budget utilisé
        const budgetUtilization = totalBudget > 0 ? (usedBudget / totalBudget) * 100 : 0;
        
        // Statistiques par département
        const departmentStats = {};
        campaigns.forEach(campaign => {
            const dept = campaign.department?.name || 'Non défini';
            if (!departmentStats[dept]) {
                departmentStats[dept] = {
                    campaigns: 0,
                    animals: 0,
                    revenue: 0,
                    expenses: 0
                };
            }
            departmentStats[dept].campaigns++;
            
            // Compter les animaux de cette campagne
            const campaignAnimals = animals.filter(a => 
                a.campaign && a.campaign._id.toString() === campaign._id.toString()
            );
            departmentStats[dept].animals += campaignAnimals.length;
            
            // Calculer revenus et dépenses pour cette campagne
            const campaignTransactions = transactions.filter(t => 
                t.campaign && t.campaign._id.toString() === campaign._id.toString()
            );
            
            campaignTransactions.forEach(transaction => {
                if (transaction.type === 'income') {
                    departmentStats[dept].revenue += transaction.amount || 0;
                } else if (transaction.type === 'expense') {
                    departmentStats[dept].expenses += transaction.amount || 0;
                }
            });
        });
        
        // Alertes par sévérité
        const alertStats = {
            critical: alerts.filter(a => a.severity === 'critical').length,
            warning: alerts.filter(a => a.severity === 'warning').length,
            info: alerts.filter(a => a.severity === 'info').length
        };
        
        // Performance des campagnes
        const campaignPerformance = campaigns.map(campaign => {
            const campaignTransactions = transactions.filter(t => 
                t.campaign && t.campaign._id.toString() === campaign._id.toString()
            );
            
            const campaignRevenue = campaignTransactions
                .filter(t => t.type === 'income')
                .reduce((sum, t) => sum + (t.amount || 0), 0);
            const campaignExpenses = campaignTransactions
                .filter(t => t.type === 'expense')
                .reduce((sum, t) => sum + (t.amount || 0), 0);
            
            const campaignROI = campaignExpenses > 0 ? 
                ((campaignRevenue - campaignExpenses) / campaignExpenses) * 100 : 0;
            
            const progress = getCampaignProgress(campaign);
            
            const campaignAnimals = animals.filter(a => 
                a.campaign && a.campaign._id.toString() === campaign._id.toString()
            );
            
            return {
                id: campaign._id,
                name: campaign.name,
                status: campaign.status,
                progress,
                budget: campaign.budget || 0,
                used: campaignExpenses,
                roi: campaignROI,
                animals: campaignAnimals.length,
                department: campaign.department?.name || 'Non défini'
            };
        });
        
        // Statistiques des utilisateurs
        const userStats = {
            total: users.length,
            active: users.filter(u => u.isActive !== false).length,
            byRole: {}
        };
        
        users.forEach(user => {
            const role = user.role || 'unknown';
            if (!userStats.byRole[role]) {
                userStats.byRole[role] = 0;
            }
            userStats.byRole[role]++;
        });
        
        // Tendances (comparaison avec mois précédent)
        const lastMonth = new Date();
        lastMonth.setMonth(lastMonth.getMonth() - 1);
        
        const lastMonthTransactions = transactions.filter(t => new Date(t.date) >= lastMonth);
        
        const lastMonthRevenue = lastMonthTransactions
            .filter(t => t.type === 'income')
            .reduce((sum, t) => sum + (t.amount || 0), 0);
        const lastMonthExpenses = lastMonthTransactions
            .filter(t => t.type === 'expense')
            .reduce((sum, t) => sum + (t.amount || 0), 0);
        
        // Données pour graphiques
        const monthlyData = generateMonthlyData(transactions);
        const categoryData = generateCategoryData(campaigns, transactions);

        console.log(`📈 KPIs calculés:`);
        console.log(`- totalCampaigns: ${totalCampaigns}`);
        console.log(`- activeCampaigns: ${activeCampaigns}`);
        console.log(`- campaignPerformance length: ${campaignPerformance.length}`);
        
        res.json({
            success: true,
            data: {
                kpis: {
                    totalAnimals,
                    activeCampaigns,
                    totalCampaigns,
                    roi,
                    mortalityRate,
                    totalStockValue,
                    totalBudget,
                    usedBudget,
                    budgetUtilization,
                    totalRevenue,
                    totalExpenses
                },
                departmentStats,
                alertStats,
                campaignPerformance,
                userStats,
                trends: {
                    lastMonthRevenue,
                    lastMonthExpenses,
                    revenueGrowth: lastMonthRevenue > 0 ? ((totalRevenue - lastMonthRevenue) / lastMonthRevenue) * 100 : 0,
                    expenseGrowth: lastMonthExpenses > 0 ? ((totalExpenses - lastMonthExpenses) / lastMonthExpenses) * 100 : 0
                },
                charts: {
                    monthly: monthlyData,
                    categories: categoryData
                }
            }
        });
        
    } catch (error) {
        console.error('Erreur dans getDashboardKPIs:', error);
        res.status(500).json({
            success: false,
            message: 'Erreur lors du chargement des KPIs du dashboard',
            error: error.message
        });
    }
};

// Fonction utilitaire pour calculer la progression d'une campagne
const getCampaignProgress = (campaign) => {
    if (!campaign.startDate || !campaign.expectedEndDate) return 0;
    
    const start = new Date(campaign.startDate).getTime();
    const end = new Date(campaign.expectedEndDate).getTime();
    const now = new Date().getTime();
    
    if (now < start) return 0;
    if (now > end) return 100;
    
    return Math.round(((now - start) / (end - start)) * 100);
};

// Générer les données mensuelles pour les graphiques
const generateMonthlyData = (transactions) => {
    const months = ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Jun', 'Jul', 'Août', 'Sep', 'Oct', 'Nov', 'Déc'];
    const currentYear = new Date().getFullYear();
    
    const monthlyRevenue = new Array(12).fill(0);
    const monthlyExpenses = new Array(12).fill(0);
    const monthlyCampaigns = new Array(12).fill(0);
    
    transactions.forEach(transaction => {
        const transDate = new Date(transaction.date);
        if (transDate.getFullYear() === currentYear) {
            const month = transDate.getMonth();
            if (transaction.type === 'income') {
                monthlyRevenue[month] += transaction.amount || 0;
            } else if (transaction.type === 'expense') {
                monthlyExpenses[month] += transaction.amount || 0;
            }
        }
    });
    
    return {
        labels: months,
        revenue: monthlyRevenue,
        expenses: monthlyExpenses,
        campaigns: monthlyCampaigns
    };
};

// Générer les données par catégorie
const generateCategoryData = (campaigns, transactions) => {
    const categoryStats = {};
    
    campaigns.forEach(campaign => {
        const category = campaign.categoryId?.name || 'Non défini';
        if (!categoryStats[category]) {
            categoryStats[category] = {
                campaigns: 0,
                animals: 0,
                revenue: 0,
                expenses: 0
            };
        }
        
        categoryStats[category].campaigns++;
        
        // Calculer revenus et dépenses pour cette campagne
        const campaignTransactions = transactions.filter(t => 
            t.campaign && t.campaign._id.toString() === campaign._id.toString()
        );
        
        campaignTransactions.forEach(transaction => {
            if (transaction.type === 'income') {
                categoryStats[category].revenue += transaction.amount || 0;
            } else if (transaction.type === 'expense') {
                categoryStats[category].expenses += transaction.amount || 0;
            }
        });
    });
    
    return categoryStats;
};

// Générer des alertes dynamiques pour toutes les campagnes actives
export const generateDynamicAlerts = async (req, res, next) => {
    try {
        console.log('🚨 Génération des alertes dynamiques...');
        
        // Récupérer toutes les campagnes actives
        const activeCampaigns = await Campaign.find({ status: 'active' });
        
        if (activeCampaigns.length === 0) {
            return res.json({
                success: true,
                message: 'Aucune campagne active',
                alerts: []
            });
        }

        const allAlerts = [];
        
        // Générer des alertes pour chaque campagne active
        for (const campaign of activeCampaigns) {
            const result = await alertService.generateAutomatedAlerts(campaign._id);
            
            // Ajouter les informations de la campagne aux alertes
            result.alerts.forEach(alert => {
                allAlerts.push({
                    ...alert,
                    campaignId: campaign._id,
                    campaignName: campaign.name,
                    department: campaign.department?.name || 'Non défini',
                    createdAt: new Date(),
                    severity: alert.level === 'critical' ? 'critical' : 
                              alert.level === 'warning' ? 'warning' : 'info',
                    title: getAlertTitle(alert.type),
                    type: alert.type
                });
            });
        }

        // Trier les alertes par sévérité
        const severityOrder = { critical: 0, warning: 1, info: 2 };
        allAlerts.sort((a, b) => severityOrder[a.severity] - severityOrder[b.severity]);

        // Calculer les statistiques des alertes
        const alertStats = {
            critical: allAlerts.filter(a => a.severity === 'critical').length,
            warning: allAlerts.filter(a => a.severity === 'warning').length,
            info: allAlerts.filter(a => a.severity === 'info').length
        };

        console.log(`✅ ${allAlerts.length} alertes générées (${alertStats.critical} critiques, ${alertStats.warning} avertissements)`);

        res.json({
            success: true,
            alerts: allAlerts,
            alertStats,
            generatedAt: new Date()
        });

    } catch (error) {
        console.error('❌ Erreur génération alertes:', error);
        res.status(500).json({
            success: false,
            message: 'Erreur lors de la génération des alertes',
            error: error.message
        });
    }
};

// Fonction utilitaire pour obtenir le titre des alertes
function getAlertTitle(type) {
    const titles = {
        mortality: 'Taux de mortalité',
        weight_loss: 'Perte de poids',
        stock: 'Stock d\'aliments',
        budget: 'Utilisation du budget',
        disease: 'Alerte sanitaire'
    };
    return titles[type] || 'Alerte système';
}
