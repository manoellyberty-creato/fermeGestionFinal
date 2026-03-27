import { defineStore } from 'pinia';
import taskService from '../services/task.service';

export const useTaskStore = defineStore('tasks', {
  state: () => ({
    tasks: [],
    loading: false,
    error: null,
    currentTask: null,
    stats: {
      pending: 0,
      in_progress: 0,
      completed: 0,
      overdue: 0
    }
  }),

  getters: {
    pendingTasks: (state) => state.tasks.filter(t => t.status === 'pending'),
    inProgressTasks: (state) => state.tasks.filter(t => t.status === 'in_progress'),
    completedTasks: (state) => state.tasks.filter(t => t.status === 'completed'),
    tasksByPriority: (state) => (priority) => state.tasks.filter(t => t.priority === priority)
  },

  actions: {
    // Charger toutes les tâches
    async fetchAllTasks(filters = {}) {
      this.loading = true;
      try {
        const response = await taskService.getAllTasks(filters);
        this.tasks = response.data.data;
        this.updateStats();
      } catch (err) {
        this.error = err.response?.data?.message || err.message;
      } finally {
        this.loading = false;
      }
    },

    // Charger mes tâches
    async fetchMyTasks(status = null) {
      this.loading = true;
      try {
        const response = await taskService.getMyTasks(status);
        this.tasks = response.data.data;
        this.updateStats();
      } catch (err) {
        this.error = err.response?.data?.message || err.message;
      } finally {
        this.loading = false;
      }
    },

    // Créer une tâche
    async createTask(taskData) {
      this.loading = true;
      try {
        const response = await taskService.createTask(taskData);
        this.tasks.push(response.data.data);
        this.updateStats();
        return response.data.data;
      } catch (err) {
        this.error = err.response?.data?.message || err.message;
        throw err;
      } finally {
        this.loading = false;
      }
    },

    // Mettre à jour une tâche
    async updateTask(id, updateData) {
      this.loading = true;
      try {
        const response = await taskService.updateTask(id, updateData);
        const index = this.tasks.findIndex(t => t._id === id);
        if (index !== -1) {
          this.tasks[index] = response.data.data;
        }
        this.updateStats();
        return response.data.data;
      } catch (err) {
        this.error = err.response?.data?.message || err.message;
        throw err;
      } finally {
        this.loading = false;
      }
    },

    // Supprimer une tâche
    async deleteTask(id) {
      this.loading = true;
      try {
        await taskService.deleteTask(id);
        this.tasks = this.tasks.filter(t => t._id !== id);
        this.updateStats();
      } catch (err) {
        this.error = err.response?.data?.message || err.message;
        throw err;
      } finally {
        this.loading = false;
      }
    },

    // Calculer les statistiques
    updateStats() {
      this.stats = {
        pending: this.tasks.filter(t => t.status === 'pending').length,
        in_progress: this.tasks.filter(t => t.status === 'in_progress').length,
        completed: this.tasks.filter(t => t.status === 'completed').length,
        overdue: this.tasks.filter(t => t.status !== 'completed' && new Date(t.dueDate) < new Date()).length
      };
    }
  }
});
