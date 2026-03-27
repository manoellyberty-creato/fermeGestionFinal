import { defineStore } from 'pinia'
import { ref } from 'vue'
import { useCampaignStore } from './campaign.store'

export const useCampaigns = defineStore('campaigns', () => {
  const campaigns = ref([])
  const loading = ref(false)
  const error = ref(null)
  
  const campaignStore = useCampaignStore()

  const fetchCampaigns = async (filters = {}, page = 1) => {
    loading.value = true
    error.value = null
    try {
      const data = await campaignStore.fetchCampaigns(filters, page)
      campaigns.value = Array.isArray(data) ? data : (data.data || [])
    } catch (err) {
      error.value = err.response?.data?.message || 'Erreur lors du chargement des campagnes'
    } finally {
      loading.value = false
    }
  }

  return {
    campaigns,
    loading,
    error,
    fetchCampaigns
  }
})
