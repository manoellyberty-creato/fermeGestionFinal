import taskService from '../services/task.service.js';

class TaskController {
    /**
     * Créer une tâche
     */
    async createTask(req, res, next) {
        try {
            const taskData = {
                ...req.body,
                createdBy: req.user.id
            };
            const task = await taskService.createTask(taskData);
            res.status(201).json({
                success: true,
                message: 'Tâche créée avec succès',
                data: task
            });
        } catch (error) {
            next(error);
        }
    }

    /**
     * Récupérer toutes les tâches
     */
    async getAllTasks(req, res, next) {
        try {
            const filters = req.query;
            const tasks = await taskService.getAllTasks(filters);
            res.json({
                success: true,
                data: tasks
            });
        } catch (error) {
            next(error);
        }
    }

    /**
     * Récupérer une tâche par ID
     */
    async getTaskById(req, res, next) {
        try {
            const task = await taskService.getTaskById(req.params.id);
            res.json({
                success: true,
                data: task
            });
        } catch (error) {
            next(error);
        }
    }

    /**
     * Mettre à jour une tâche
     */
    async updateTask(req, res, next) {
        try {
            const task = await taskService.updateTask(req.params.id, req.body);
            res.json({
                success: true,
                message: 'Tâche mise à jour avec succès',
                data: task
            });
        } catch (error) {
            next(error);
        }
    }

    /**
     * Supprimer une tâche
     */
    async deleteTask(req, res, next) {
        try {
            await taskService.deleteTask(req.params.id);
            res.json({
                success: true,
                message: 'Tâche supprimée avec succès'
            });
        } catch (error) {
            next(error);
        }
    }

    /**
     * Récupérer mes tâches (Agent)
     */
    async getMyTasks(req, res, next) {
        try {
            const { status } = req.query;
            const tasks = await taskService.getTasksByUser(req.user.id, status);
            res.json({
                success: true,
                data: tasks
            });
        } catch (error) {
            next(error);
        }
    }
}

export default new TaskController();
