import express from 'express';
import { getAnalyticsData } from '../controllers/analytics.controller.js';

const router = express.Router();

// Route principale pour récupérer toutes les données analytiques
router.get('/data', getAnalyticsData);

export default router;
