import Campaign from '../models/Campaign.js';
import Transaction from '../models/Transaction.js';
import Animal from '../models/Animal.js';
import Feed from '../models/Feed.js';

export const getAnalyticsData = async (req, res, next) => {
    try {
        console.log('📊 Début getAnalyticsData');
        const { period = 30 } = req.query; // période en jours par défaut
        console.log(`📅 Période demandée: ${period} jours`);
        
        const startDate = new Date();
        startDate.setDate(startDate.getDate() - parseInt(period));
        console.log(`📅 Date de début: ${startDate}`);
        
        // Récupérer toutes les campagnes
        console.log('🔍 Recherche des campagnes...');
        const campaigns = await Campaign.find()
            .populate('department', 'name')
            .lean();
        console.log(`📋 ${campaigns.length} campagnes trouvées`);
        
        // Si aucune campagne, retourner des données vides
        if (campaigns.length === 0) {
            console.log('⚠️ Aucune campagne trouvée - retour de données vides');
            return res.json({
                success: true,
                data: {
                    campaigns: [],
                    totalRevenue: 0,
                    totalExpenses: 0,
                    totalAnimals: 0,
                    totalStockValue: 0,
                    revenueGrowth: 0,
                    expenseGrowth: 0,
                    campaignStats: []
                }
            });
        }
        
        // Récupérer les transactions liées aux campagnes
        console.log('💰 Recherche des transactions...');
        const campaignIds = campaigns.map(c => c._id);
        const transactions = await Transaction.find({
            date: { $gte: startDate },
            campaign: { $in: campaignIds }
        }).populate('campaign', 'name').lean();
        console.log(`💳 ${transactions.length} transactions trouvées`);
        
        // Récupérer les animaux liés aux campagnes
        console.log('🐄 Recherche des animaux...');
        const animals = await Animal.find({
            campaign: { $in: campaignIds }
        }).populate('campaign', 'name').lean();
        console.log(`🦆 ${animals.length} animaux trouvés`);
        
        // Récupérer les feeds
        console.log('🌾 Recherche des feeds...');
        const feeds = await Feed.find().lean();
        console.log(`🌾 ${feeds.length} feeds trouvés`);

        // Calculer les revenus et dépenses
        console.log('💯 Calcul des revenus et dépenses...');
        const revenues = transactions.filter(t => t.type === 'income');
        const expenses = transactions.filter(t => t.type === 'expense');
        console.log(`💰 ${revenues.length} revenus, ${expenses.length} dépenses`);

        // Calculs simples
        const totalRevenue = revenues.reduce((sum, t) => sum + (t.amount || 0), 0);
        const totalExpenses = expenses.reduce((sum, t) => sum + (t.amount || 0), 0);
        const totalAnimals = animals.length;
        
        console.log(`📊 Résultats: Revenue=${totalRevenue}, Dépenses=${totalExpenses}, Animaux=${totalAnimals}`);

        // Calculer la valeur du stock
        const totalStockValue = feeds.reduce((sum, feed) => 
            sum + ((feed.stock || 0) * (feed.unitPrice || 0)), 0
        );

        console.log('📤 Envoi de la réponse...');
        res.json({
            success: true,
            data: {
                campaigns: [],
                totalRevenue,
                totalExpenses,
                totalAnimals,
                totalStockValue,
                revenueGrowth: 0,
                expenseGrowth: 0
            }
        });
        
    } catch (error) {
        console.error('Erreur dans getAnalyticsData:', error);
        res.status(500).json({
            success: false,
            message: 'Erreur lors de la récupération des données analytiques',
            error: error.message
        });
    }
};
