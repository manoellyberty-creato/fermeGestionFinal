import express from 'express';
import * as animalCtrl from '../controllers/animal.controller.js';
import requireAuth from '../middlewares/requireAuth.js';

const router = express.Router();

// Toutes les routes d'animaux requièrent une authentification
router.use(requireAuth);

router.get('/', animalCtrl.getAll);
router.post('/', animalCtrl.create);
router.get('/:id', animalCtrl.getOne);
router.put('/:id', animalCtrl.update);
router.delete('/:id', animalCtrl.remove);
router.post('/:id/weight', animalCtrl.recordWeight);

// Nouvelles routes pour le QR Code et le Scan
router.get('/:id/qrcode', animalCtrl.generateQRCode);
router.get('/scan/:tagNumber', animalCtrl.scan);
router.get('/scan/:tagNumber/history', (req, res) => res.status(501).json({ message: "Historique non implémenté" })); // Placeholder
router.put('/scan/:tagNumber/weight', animalCtrl.updateWeight);
router.put('/scan/:tagNumber/status', animalCtrl.updateStatus);

// Statistiques par campagne
router.get('/campaign/:campaignId/stats', animalCtrl.getCampaignStats);

export default router;
