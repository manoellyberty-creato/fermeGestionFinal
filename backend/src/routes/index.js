// Fichier principal des routes de l'application
import authRoutes from './auth.routes.js';
import userRoutes from './users.routes.js';
import animalRoutes from './animals.routes.js';
import campaignRoutes from './campaigns.routes.js';
import categoryRoutes from './categories.routes.js';
import departmentRoutes from './departments.routes.js';
import feedRoutes from './feed.routes.js';
import healthRoutes from './health.routes.js';
import reportRoutes from './reports.routes.js';
import analyticsRoutes from './analytics.routes.js';
import dashboardRoutes from './dashboard.routes.js';
import meRoutes from './me.routes.js';
import alertRoutes from './alerts.routes.js';
import taskRoutes from './tasks.routes.js';
import { Router } from 'express';
const router = Router();
 
// Toutes les routes d'authentification seront préfixées par /auth
router.use('/auth', authRoutes);
router.use('/users', userRoutes);
 

// Routes des animaux
router.use('/animals', animalRoutes);

// Routes des campagnes
router.use("/campaigns", campaignRoutes);

// Routes des catégories
router.use("/categories", categoryRoutes);

// Routes des départements
router.use("/departments", departmentRoutes);

// Routes des alertes
router.use("/alerts", alertRoutes);

// Routes des tâches
router.use("/tasks", taskRoutes);

// Routes de l'alimentation
router.use('/feed', feedRoutes);

// Routes de santé (nouveau module)
router.use('/health', healthRoutes);

// Routes des rapports financiers (nouveau module)
router.use('/reports', reportRoutes);

// Routes analytiques (nouveau module)
router.use('/analytics', analyticsRoutes);

// Routes dashboard (nouveau module)
router.use('/dashboard', dashboardRoutes);



// Routes personnelles (profil utilisateur)
router.use('/me', meRoutes);

export default router;
