import express from 'express';
import taskController from '../controllers/task.controller.js';
import requireAuth from '../middlewares/requireAuth.js';
import requireRole from '../middlewares/requireRole.js';

const router = express.Router();

router.use(requireAuth);

// Récupérer mes tâches (pour les agents)
router.get('/my-tasks', taskController.getMyTasks);

// Gestion des tâches (Admin et Manager)
router.post('/', requireRole(['admin', 'manager']), taskController.createTask);
router.get('/', requireRole(['admin', 'manager']), taskController.getAllTasks);
router.get('/:id', taskController.getTaskById);
router.patch('/:id', taskController.updateTask); // Les agents peuvent mettre à jour le statut
router.delete('/:id', requireRole(['admin', 'manager']), taskController.deleteTask);

export default router;
