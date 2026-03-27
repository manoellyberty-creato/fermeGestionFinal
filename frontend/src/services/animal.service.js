import api from '@/services/api'

export const animalService = {
  getAll: (params) => api.get('/animals', { params }).then(res => res.data),
  getOne: (id) => api.get(`/animals/${id}`).then(res => res.data),
  create: (data) => api.post('/animals', data).then(res => res.data),
  update: (id, data) => api.put(`/animals/${id}`, data).then(res => res.data),
  delete: (id) => api.delete(`/animals/${id}`).then(res => res.data),
  
  // Fonctions supplémentaires issues du conflit
  generateQRCode: (id) => api.get(`/animals/${id}/qrcode`, { responseType: 'blob' }),
  scan: (tagNumber) => api.get(`/animals/scan/${tagNumber}`).then(res => res.data),
  getHistory: (tagNumber) => api.get(`/animals/scan/${tagNumber}/history`).then(res => res.data),
  getCampaignStats: (campaignId) => api.get(`/animals/campaign/${campaignId}/stats`).then(res => res.data),
  updateWeight: (tagNumber, weight) => api.put(`/animals/scan/${tagNumber}/weight`, { weight }).then(res => res.data),
  updateStatus: (tagNumber, status, additionalData = {}) => api.put(`/animals/scan/${tagNumber}/status`, { status, ...additionalData }).then(res => res.data),
};
