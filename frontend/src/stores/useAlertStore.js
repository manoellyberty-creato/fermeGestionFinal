import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { 
  getAlerts, 
  markAsRead, 
  generateAutomatedAlerts, 
  createAlert, 
  resolveAlert,
  assignAlert,
  getThresholds,
  updateThreshold
} from '@/services/alert.service'
import { useAuthStore } from './useAuth'

export const useAlertStore = defineStore('alert', () => {
  const authStore = useAuthStore()
  const alerts = ref([])
  const thresholds = ref([])
  const loading = ref(false)
  const error = ref(null)

  // Filtres
  const filters = ref({
    status: 'all', // all, new, in_progress, resolved
    urgency: 'all', // all, low, medium, high, critical
    type: 'all', // all, mortality, weight_loss, disease, stock, health, budget, anomaly
    campaignId: 'all',
    department: 'all'
  })

  // Statistiques
  const stats = computed(() => {
    const active = alerts.value.filter(a => a.status !== 'resolved').length
    const resolved = alerts.value.filter(a => a.status === 'resolved').length
    const critical = alerts.value.filter(a => a.urgency === 'critical' && a.status !== 'resolved').length
    const byType = {
      stock: alerts.value.filter(a => a.type === 'stock').length,
      health: alerts.value.filter(a => a.type === 'health').length,
      budget: alerts.value.filter(a => a.type === 'budget').length,
      anomaly: alerts.value.filter(a => a.type === 'anomaly').length
    }

    return { active, resolved, critical, byType }
  })

  // Actions
  const fetchAlerts = async (params = {}) => {
    loading.value = true
    error.value = null
    try {
      // Si l'utilisateur est un manager, ne récupérer que ses alertes
      if (authStore.user?.role === 'manager') {
        params.managerId = authStore.user._id
      }
      const response = await getAlerts(params)
      alerts.value = response.data.data || []
    } catch (err) {
      error.value = err.message || 'Erreur lors du chargement des alertes'
      console.error('Erreur fetch alerts:', err)
    } finally {
      loading.value = false
    }
  }

  const assignAlertToUser = async (alertId, userId) => {
    try {
      const response = await assignAlert(alertId, userId)
      const index = alerts.value.findIndex(a => a._id === alertId)
      if (index !== -1) {
        alerts.value[index] = response.data.data
      }
      return response.data
    } catch (err) {
      error.value = err.message || 'Erreur lors de l\'assignation'
      throw err
    }
  }

  const fetchThresholds = async () => {
    try {
      const response = await getThresholds()
      thresholds.value = response.data.data || []
    } catch (err) {
      console.error('Erreur fetch thresholds:', err)
    }
  }

  const updateThresholdAction = async (type, data) => {
    try {
      const response = await updateThreshold(type, data)
      await fetchThresholds()
      return response.data
    } catch (err) {
      error.value = err.message || 'Erreur lors de la mise à jour du seuil'
      throw err
    }
  }

  const resolveAlertAction = async (alertId) => {
    try {
      const response = await resolveAlert(alertId)
      const index = alerts.value.findIndex(a => a._id === alertId)
      if (index !== -1) {
        alerts.value[index] = response.data.data
      }
      return response.data
    } catch (err) {
      error.value = err.message || 'Erreur lors de la résolution'
      throw err
    }
  }

  const generateAlerts = async (campaignId) => {
    try {
      const response = await generateAutomatedAlerts({ campaignId })
      // Recharger les alertes après génération
      await fetchAlerts()
      return response.data
    } catch (err) {
      error.value = err.message || 'Erreur lors de la génération des alertes'
      throw err
    }
  }

  const createNewAlert = async (alertData) => {
    try {
      const response = await createAlert(alertData)
      alerts.value.unshift(response.data.data)
      return response.data
    } catch (err) {
      error.value = err.message || 'Erreur lors de la création de l\'alerte'
      throw err
    }
  }

  const setFilter = (key, value) => {
    filters.value[key] = value
  }

  const clearFilters = () => {
    filters.value = {
      status: 'all',
      urgency: 'all',
      type: 'all',
      campaignId: 'all',
      department: 'all'
    }
  }

  return {
    // State
    alerts,
    thresholds,
    loading,
    error,
    filters,

    // Computed
    stats,

    // Actions
    fetchAlerts,
    assignAlertToUser,
    fetchThresholds,
    updateThresholdAction,
    resolveAlertAction,
    generateAlerts,
    createNewAlert,
    setFilter,
    clearFilters
  }
})