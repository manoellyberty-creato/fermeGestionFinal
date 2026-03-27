import { defineStore } from 'pinia'
import api from '@/services/api'

const API_BASE = '/campaigns'
const CATEGORIES_API = '/categories'
const DEPARTMENTS_API = '/departments'

export const useCampaignStore = defineStore('campaign', {
  state: () => ({
    campaigns: [],
    categories: [],
    departments: [],
    currentCampaign: null,
    campaignAnimals: [],
    campaignDetails: {
      animals: [],
      prescriptions: [],
      consumptions: [],
      transactions: [],
      averageGrowth: []
    },
    loading: false,
    loadingCategories: false,
    loadingDepartments: false,
    error: null,
    pagination: {
      page: 1,
      limit: 10
    }
  }),

  actions: {
    // CATÉGORIES
    async fetchCategories(department = null) {
      this.loadingCategories = true
      try {
        const params = department ? { department } : {}
        const res = await api.get(CATEGORIES_API, { params })
        this.categories = res.data
        return res.data
      } catch (err) {
        this.error = err.response?.data?.message || "Erreur lors du chargement des catégories"
        return []
      } finally {
        this.loadingCategories = false
      }
    },

    // DÉPARTEMENTS
    async fetchDepartments() {
      this.loadingDepartments = true
      try {
        const res = await api.get(DEPARTMENTS_API)
        this.departments = res.data
        return res.data
      } catch (err) {
        this.error = err.response?.data?.message || "Erreur lors du chargement des départements"
        return []
      } finally {
        this.loadingDepartments = false
      }
    },

    // 1. RÉCUPÉRATION GLOBALE (avec pagination)
    async fetchCampaigns(filters = {}, page = 1) {
      this.loading = true
      try {
        const params = new URLSearchParams()
        params.set('page', page)
        if (filters.search) params.set('search', filters.search)
        if (filters.category) params.set('category', filters.category)
        if (filters.department) params.set('department', filters.department)
        if (filters.status) params.set('status', filters.status)
        if (filters.startDate) params.set('startDate', filters.startDate)
        if (filters.endDate) params.set('endDate', filters.endDate)
        if (filters.species) params.set('species', filters.species)

        const res = await api.get(`${API_BASE}?${params.toString()}`)
        this.campaigns = res.data
        this.pagination.page = page
        return res.data
      } catch (err) {
        this.error = err.response?.data?.message || "Erreur lors du chargement des campagnes"
        return []
      } finally {
        this.loading = false
      }
    },

    // 2. RÉCUPÉRATION D'UNE CAMPAGNE PRÉCISE
    async fetchCampaignById(id) {
      this.loading = true
      try {
        const res = await api.get(`${API_BASE}/${id}`)
        this.currentCampaign = res.data
        return res.data
      } catch (err) {
        this.error = err.response?.data?.message || "Erreur chargement campagne"
      } finally {
        this.loading = false
      }
    },

    async fetchCampaignFullDetails(id, forceRefresh = false) {
      // Si les données sont déjà chargées et pas de refresh forcé, retourner les données existantes
      if (!forceRefresh && this.currentCampaign?._id === id && this.campaignDetails.animals?.length > 0) {
        return {
          campaign: this.currentCampaign,
          ...this.campaignDetails
        }
      }

      this.loading = true
      try {
        // Charger d'abord les données de base de la campagne
        const campaignRes = await api.get(`${API_BASE}/${id}`)
        this.currentCampaign = campaignRes.data

        // Initialiser les détails vides
        this.campaignDetails = {
          animals: [],
          prescriptions: [],
          consumptions: [],
          transactions: [],
          averageGrowth: []
        }

        // Charger les données détaillées en parallèle
        const [detailsRes] = await Promise.all([
          api.get(`${API_BASE}/${id}/details`)
        ])

        this.campaignDetails = {
          animals: detailsRes.data.animals || [],
          prescriptions: detailsRes.data.prescriptions || [],
          consumptions: detailsRes.data.consumptions || [],
          transactions: detailsRes.data.transactions || [],
          averageGrowth: detailsRes.data.averageGrowth || []
        }

        return detailsRes.data
      } catch (err) {
        this.error = err.response?.data?.message || "Erreur chargement détails campagne"
        throw err
      } finally {
        this.loading = false
      }
    },

    // Charger uniquement les animaux (pour les onglets spécifiques)
    async fetchCampaignAnimals(id) {
      try {
        if (this.currentCampaign?._id === id && this.campaignDetails.animals?.length > 0) {
          return this.campaignDetails.animals
        }
        
        const res = await api.get(`${API_BASE}/${id}/details`)
        this.campaignDetails.animals = res.data.animals || []
        return this.campaignDetails.animals
      } catch (err) {
        console.error("Erreur chargement animaux:", err)
        return []
      }
    },

    // Charger uniquement les prescriptions
    async fetchCampaignPrescriptions(id) {
      try {
        if (this.currentCampaign?._id === id && this.campaignDetails.prescriptions?.length > 0) {
          return this.campaignDetails.prescriptions
        }
        
        const res = await api.get(`${API_BASE}/${id}/details`)
        this.campaignDetails.prescriptions = res.data.prescriptions || []
        return this.campaignDetails.prescriptions
      } catch (err) {
        console.error("Erreur chargement prescriptions:", err)
        return []
      }
    },

    // Charger uniquement les consommations
    async fetchCampaignConsumptions(id) {
      try {
        if (this.currentCampaign?._id === id && this.campaignDetails.consumptions?.length > 0) {
          return this.campaignDetails.consumptions
        }
        
        const res = await api.get(`${API_BASE}/${id}/details`)
        this.campaignDetails.consumptions = res.data.consumptions || []
        return this.campaignDetails.consumptions
      } catch (err) {
        console.error("Erreur chargement consommations:", err)
        return []
      }
    },

    // Charger uniquement les transactions
    async fetchCampaignTransactions(id) {
      try {
        if (this.currentCampaign?._id === id && this.campaignDetails.transactions?.length > 0) {
          return this.campaignDetails.transactions
        }
        
        const res = await api.get(`${API_BASE}/${id}/details`)
        this.campaignDetails.transactions = res.data.transactions || []
        return this.campaignDetails.transactions
      } catch (err) {
        console.error("Erreur chargement transactions:", err)
        return []
      }
    },

    // 3. CRÉATION (Lie le controller createCampaignController)
    async createCampaign(data) {
      try {
        const res = await api.post(`${API_BASE}/create`, data)
        this.campaigns.unshift(res.data)
        return { success: true, data: res.data }
      } catch (err) {
        return { success: false, error: err.response?.data?.message || "Échec création campagne" }
      }
    },

    // 4. MODIFICATION (updateCampaignController)
    async updateCampaign(id, data) {
      try {
        const res = await api.patch(`${API_BASE}/update/${id}`, data)
        this.currentCampaign = res.data
        
        // Mettre à jour dans la liste locale aussi
        const index = this.campaigns.findIndex(c => c._id === id)
        if (index !== -1) {
          this.campaigns[index] = { ...this.campaigns[index], ...res.data }
        }
        
        return { success: true }
      } catch (err) {
        return { success: false, error: err.response?.data?.message || "Échec mise à jour campagne" }
      }
    },

    // Actions rapides
    async addAnimal(data) {
      try {
        const res = await api.post('/animals', data)
        this.campaignDetails.animals.unshift(res.data)
        return { success: true }
      } catch (err) {
        return { success: false, error: err.response?.data?.message || "Erreur ajout animal" }
      }
    },

    async recordWeight(animalId, weight, date) {
      try {
        const res = await api.post(`/animals/${animalId}/weight`, { weight, date })
        // Mettre à jour l'animal dans la liste locale
        const index = this.campaignDetails.animals.findIndex(a => a._id === animalId)
        if (index !== -1) {
          this.campaignDetails.animals[index] = res.data
        }
        
        // Mettre à jour seulement la courbe de croissance, pas tout recharger
        // Option 1: Mettre à jour la courbe localement si possible
        // Option 2: Recharger uniquement les données de croissance
        const campaignId = this.currentCampaign._id
        try {
          const growthRes = await api.get(`${API_BASE}/${campaignId}/details`)
          this.campaignDetails.averageGrowth = growthRes.data.averageGrowth || []
        } catch (err) {
          console.warn("Impossible de mettre à jour la courbe:", err)
        }
        
        return { success: true }
      } catch (err) {
        return { success: false, error: err.response?.data?.message || "Erreur enregistrement poids" }
      }
    },

    async distributeFeed(data) {
      try {
        const res = await api.post('/feed/consumption', data)
        this.campaignDetails.consumptions.unshift(res.data)
        return { success: true }
      } catch (err) {
        return { success: false, error: err.response?.data?.message || "Erreur distribution aliments" }
      }
    },

    async addTransaction(data) {
      try {
        const res = await api.post('/reports/transactions', data)
        this.campaignDetails.transactions.unshift(res.data)
        // Mettre à jour le coût total de la campagne
        if (res.data.type === 'expense') {
          this.currentCampaign.totalCost = (this.currentCampaign.totalCost || 0) + res.data.amount
        }
        return { success: true }
      } catch (err) {
        return { success: false, error: err.response?.data?.message || "Erreur ajout transaction" }
      }
    },

    async addPrescription(data) {
      try {
        const res = await api.post('/health/prescriptions', data)
        this.campaignDetails.prescriptions.unshift(res.data)
        return { success: true }
      } catch (err) {
        return { success: false, error: err.response?.data?.message || "Erreur création prescription" }
      }
    },

    // Action spécifique pour clôturer
    async closeCampaign(id) {
      return await this.updateCampaign(id, { 
        status: 'completed',
        actualEndDate: new Date().toISOString()
      })
    },

    // 5. SUPPRESSION (deleteCampaignController)
    async deleteCampaign(id) {
      try {
        await api.delete(`${API_BASE}/delete/${id}`)
        this.campaigns = this.campaigns.filter(c => c._id !== id)
        return { success: true }
      } catch (err) {
        return { success: false, error: err.response?.data?.message || "Échec suppression campagne" }
      }
    },

    async fetchCampaignAnimals(campaignId) {
      try {
        const res = await api.get(`/animals?campaignId=${campaignId}`)
        this.campaignAnimals = res.data.data || res.data
        return { success: true, data: this.campaignAnimals }
      } catch (err) {
        return { success: false, error: err.response?.data?.message || "Erreur chargement animaux" }
      }
    },
    // 6. ASSIGNATIONS (Gère dynamiquement les 4 rôles de ton backend)
    async assignMember({ campaignId, userId, role }) {
      try {
        let slug = ''
        // On calque exactement tes routes Express
        switch (role) {
          case 'agent': slug = 'assignAgent'; break
          case 'manager': slug = 'assignManager'; break
          case 'veterinaire': slug = 'assignVeterinarian'; break
          case 'comptable': slug = 'assignComptable'; break
          default: throw new Error("Rôle non supporté")
        }

        const res = await api.put(`${API_BASE}/${slug}/${campaignId}/${userId}`)
        
        // ✅ Mise à jour réactive complète : backend retourne la campagne populée
        if (this.currentCampaign && this.currentCampaign._id === campaignId) {
          // Remplacer la campagne entière pour garantir la réactivité
          this.currentCampaign = res.data
        }
        return { success: true, data: res.data }
      } catch (err) {
        return { success: false, error: err.response?.data?.message }
      }
    },

    // 7. DÉSASSIGNATION (unassignAgentFromCampaignController)
    async unassignMember(campaignId, userId) {
      try {
        const res = await api.delete(`${API_BASE}/unassign/${campaignId}/${userId}`)
        
        // ✅ Remplacer la campagne entière pour garantir la réactivité
        // Le backend retourne maintenant la campagne complètement populée
        if (this.currentCampaign && this.currentCampaign._id === campaignId) {
          this.currentCampaign = res.data
        }
        return { success: true }
      } catch (err) {
        return { success: false, error: err.response?.data?.message }
      }
    }
  }
})