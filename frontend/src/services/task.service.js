import api from './api';

export const taskService = {
  // Créer une tâche
  createTask(taskData) {
    return api.post('/tasks', taskData);
  },

  // Récupérer toutes les tâches (Admin/Manager)
  getAllTasks(filters = {}) {
    return api.get('/tasks', { params: filters });
  },

  // Récupérer mes tâches (Agent)
  getMyTasks(status = null) {
    return api.get('/tasks/my-tasks', { params: { status } });
  },

  // Mettre à jour une tâche
  updateTask(id, updateData) {
    return api.patch(`/tasks/${id}`, updateData);
  },

  // Supprimer une tâche
  deleteTask(id) {
    return api.delete(`/tasks/${id}`);
  },

  // Récupérer une tâche par ID
  getTaskById(id) {
    return api.get(`/tasks/${id}`);
  }
};

export default taskService;
