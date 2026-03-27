import Task from '../models/Task.js';
import User from '../models/User.js';
import Campaign from '../models/Campaign.js';

class TaskService {
    /**
     * Crée une nouvelle tâche
     */
    async createTask(taskData) {
        try {
            const task = new Task(taskData);
            await task.save();
            return await Task.findById(task._id)
                .populate('assignedTo', 'name email role')
                .populate('campaignId', 'name')
                .populate('createdBy', 'name');
        } catch (error) {
            throw new Error(`Erreur lors de la création de la tâche: ${error.message}`);
        }
    }

    /**
     * Récupère toutes les tâches avec filtres
     */
    async getAllTasks(filters = {}) {
        try {
            const query = {};
            if (filters.campaignId) query.campaignId = filters.campaignId;
            if (filters.assignedTo) query.assignedTo = filters.assignedTo;
            if (filters.status) query.status = filters.status;
            if (filters.priority) query.priority = filters.priority;

            return await Task.find(query)
                .populate('assignedTo', 'name email role')
                .populate('campaignId', 'name')
                .populate('createdBy', 'name')
                .sort({ dueDate: 1 });
        } catch (error) {
            throw new Error(`Erreur lors de la récupération des tâches: ${error.message}`);
        }
    }

    /**
     * Récupère une tâche par ID
     */
    async getTaskById(id) {
        try {
            const task = await Task.findById(id)
                .populate('assignedTo', 'name email role')
                .populate('campaignId', 'name')
                .populate('createdBy', 'name');
            if (!task) throw new Error('Tâche non trouvée');
            return task;
        } catch (error) {
            throw new Error(`Erreur lors de la récupération de la tâche: ${error.message}`);
        }
    }

    /**
     * Met à jour une tâche
     */
    async updateTask(id, updateData) {
        try {
            if (updateData.status === 'completed') {
                updateData.completedAt = new Date();
            }
            const task = await Task.findByIdAndUpdate(id, updateData, { new: true })
                .populate('assignedTo', 'name email role')
                .populate('campaignId', 'name')
                .populate('createdBy', 'name');
            if (!task) throw new Error('Tâche non trouvée');
            return task;
        } catch (error) {
            throw new Error(`Erreur lors de la mise à jour de la tâche: ${error.message}`);
        }
    }

    /**
     * Supprime une tâche
     */
    async deleteTask(id) {
        try {
            const task = await Task.findByIdAndDelete(id);
            if (!task) throw new Error('Tâche non trouvée');
            return task;
        } catch (error) {
            throw new Error(`Erreur lors de la suppression de la tâche: ${error.message}`);
        }
    }

    /**
     * Récupère les tâches d'un utilisateur spécifique
     */
    async getTasksByUser(userId, status = null) {
        try {
            const query = { assignedTo: userId };
            if (status) query.status = status;
            return await Task.find(query)
                .populate('campaignId', 'name')
                .populate('createdBy', 'name')
                .sort({ dueDate: 1 });
        } catch (error) {
            throw new Error(`Erreur lors de la récupération des tâches de l'utilisateur: ${error.message}`);
        }
    }
}

export default new TaskService();
