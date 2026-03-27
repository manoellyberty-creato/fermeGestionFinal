import api from './api';

export function getAllWithStats() {
  return api.get('/departments');
}

export function getDepartmentById(id) {
  return api.get(`/departments/${id}`);
}

export const departmentService = {
  getAll: () => api.get('/departments').then(res => res.data),
  getAllWithStats,
  getDepartmentById
};
