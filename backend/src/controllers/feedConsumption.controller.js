import FeedConsumption from '../models/FeedConsumption.js';
import Feed from '../models/Feed.js';

export const getAll = async (req, res) => {
    try {
        const consumptions = await FeedConsumption.find(req.query)
            .populate('feed distributedBy')
            .sort({ date: -1 });
        res.json(consumptions);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

export const create = async (req, res) => {
    try {
        const { feed, quantity, campaign, date, notes } = req.body;
        
        // Vérifier le stock
        const feedItem = await Feed.findById(feed);
        if (!feedItem) throw new Error('Aliment non trouvé');
        if (feedItem.stock < quantity) throw new Error('Stock insuffisant');

        const consumption = new FeedConsumption({
            feed,
            quantity,
            campaign,
            date: date || new Date(),
            distributedBy: req.user.id,
            unit: feedItem.unit,
            notes
        });

        await consumption.save();

        // Mettre à jour le stock
        feedItem.stock -= quantity;
        await feedItem.save();

        const populated = await consumption.populate('feed distributedBy');
        res.status(201).json(populated);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
};
