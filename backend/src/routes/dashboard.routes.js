import express from 'express';
import { getDashboardKPIs, generateDynamicAlerts } from '../controllers/dashboard.controller.js';

const router = express.Router();

// Route pour récupérer tous les KPIs du dashboard
router.get('/kpis', getDashboardKPIs);

// Route pour générer les alertes dynamiques
router.get('/alerts', generateDynamicAlerts);

export default router;
