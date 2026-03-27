import api from './api'

// Campaigns
export const getCampaigns = (params = {}) => {
  return api.get('/campaigns', { params })
}

export const getCampaignById = (id) => {
  return api.get(`/campaigns/${id}`)
}

// Animals
export const getAnimals = (params = {}) => {
  return api.get('/animals', { params })
}

export const getSickAnimals = (campaignId) => {
  return api.get(`/animals/campaign/${campaignId}/sick`)
}

// Alerts
export const getAlerts = () => {
  return api.get('/alerts')
}

export const markAlertRead = (alertId) => {
  return api.post(`/alerts/${alertId}/read`)
}

// Tâches (Backend)
export const getAgentTasks = (status = null) => {
  return api.get('/tasks/my-tasks', { params: { status } })
}

export const updateTaskStatus = (id, status) => {
  return api.patch(`/tasks/${id}`, { status })
}

