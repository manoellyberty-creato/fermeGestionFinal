import { defineStore } from 'pinia'
import api from '@/services/api.js'

export const useAnalyticsStore = defineStore('analytics', {
  state: () => ({
    loading: false,
    error: null,
    data: null,
    period: 30,
    kpis: {
      totalRevenue: 0,
      totalExpenses: 0,
      totalProfit: 0,
      totalStockValue: 0,
      overallMortalityRate: 0,
      revenueTrend: 0,
      expenseTrend: 0
    },
    campaignStats: [],
    financialFluctuations: null,
    stockEvolution: null,
    mortalityByCampaign: []
  }),

  getters: {
    roi: (state) => {
      if (state.kpis.totalExpenses === 0) return 0
      return ((state.kpis.totalRevenue - state.kpis.totalExpenses) / state.kpis.totalExpenses) * 100
    },

    profitMargin: (state) => {
      if (state.kpis.totalRevenue === 0) return 0
      return (state.kpis.totalProfit / state.kpis.totalRevenue) * 100
    },

    bestPerformingCampaign: (state) => {
      if (!state.campaignStats.length) return null
      return state.campaignStats.reduce((best, campaign) => 
        campaign.roi > best.roi ? campaign : best
      )
    },

    worstPerformingCampaign: (state) => {
      if (!state.campaignStats.length) return null
      return state.campaignStats.reduce((worst, campaign) => 
        campaign.roi < worst.roi ? campaign : worst
      )
    },

    campaignsByStatus: (state) => {
      const status = {
        preparation: 0,
        active: 0,
        completed: 0
      }
      
      state.campaignStats.forEach(campaign => {
        if (status[campaign.status] !== undefined) {
          status[campaign.status]++
        }
      })
      
      return status
    }
  },

  actions: {
    async fetchAnalyticsData(period = 30) {
      this.loading = true
      this.error = null
      this.period = period

      try {
        const response = await api.get(`/analytics/data?period=${period}`)
        
        if (response.data.success) {
          this.setData(response.data.data)
        } else {
          throw new Error(response.data.message || 'Erreur lors du chargement des données')
        }
      } catch (error) {
        console.error('Erreur fetchAnalyticsData:', error)
        this.error = error.message || 'Impossible de charger les données analytiques'
        
        // Générer des données de démonstration en cas d'erreur
        this.generateDemoData()
      } finally {
        this.loading = false
      }
    },

    setData(data) {
      this.data = data
      // Mettre à jour les KPIs depuis les données de l'API
      this.kpis = {
        totalRevenue: data.totalRevenue || 0,
        totalExpenses: data.totalExpenses || 0,
        totalProfit: (data.totalRevenue || 0) - (data.totalExpenses || 0),
        totalStockValue: data.totalStockValue || 0,
        overallMortalityRate: 0,
        revenueTrend: data.revenueGrowth || 0,
        expenseTrend: data.expenseGrowth || 0
      }
      this.campaignStats = data.campaignStats || []
      this.financialFluctuations = data.financialFluctuations
      this.stockEvolution = data.stockEvolution
      this.mortalityByCampaign = data.mortalityByCampaign || []
    },

    generateDemoData() {
      // Générer des données de démonstration réalistes
      const demoData = {
        summary: {
          totalRevenue: 8500000,
          totalExpenses: 5200000,
          totalProfit: 3300000,
          totalStockValue: 2800000,
          overallMortalityRate: 3.2,
          revenueTrend: 12.5,
          expenseTrend: -5.2,
          period: this.period
        },
        campaignStats: [
          {
            id: '1',
            name: 'Vaccination Printemps 2026',
            status: 'active',
            revenue: 2500000,
            expenses: 1800000,
            profit: 700000,
            roi: 38.9,
            totalAnimals: 150,
            deadAnimals: 4,
            mortalityRate: 2.7,
            budget: 2000000,
            budgetUsage: 90
          },
          {
            id: '2',
            name: 'Élevage Volaille Q1',
            status: 'completed',
            revenue: 3200000,
            expenses: 2100000,
            profit: 1100000,
            roi: 52.4,
            totalAnimals: 200,
            deadAnimals: 8,
            mortalityRate: 4.0,
            budget: 2500000,
            budgetUsage: 84
          },
          {
            id: '3',
            name: 'Production Bétail H1',
            status: 'preparation',
            revenue: 2800000,
            expenses: 1300000,
            profit: 1500000,
            roi: 115.4,
            totalAnimals: 80,
            deadAnimals: 2,
            mortalityRate: 2.5,
            budget: 1500000,
            budgetUsage: 87
          }
        ],
        financialFluctuations: {
          months: ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Jun', 'Jul', 'Août', 'Sep', 'Oct', 'Nov', 'Déc'],
          revenueData: [450000, 520000, 480000, 610000, 580000, 670000, 720000, 690000, 750000, 810000, 780000, 850000],
          expenseData: [320000, 380000, 350000, 420000, 390000, 450000, 480000, 460000, 510000, 490000, 520000, 550000]
        },
        stockEvolution: {
          weeks: ['Sem 1', 'Sem 2', 'Sem 3', 'Sem 4'],
          stockData: [2500000, 2300000, 2800000, 2600000]
        },
        mortalityByCampaign: [
          { name: 'Vaccination Printemps 2026', mortalityRate: 2.7 },
          { name: 'Élevage Volaille Q1', mortalityRate: 4.0 },
          { name: 'Production Bétail H1', mortalityRate: 2.5 }
        ]
      }
      
      this.setData(demoData)
    },

    async refreshData() {
      await this.fetchAnalyticsData(this.period)
    },

    setPeriod(period) {
      this.period = period
      this.fetchAnalyticsData(period)
    },

    // Getters utilitaires pour le formatage
    formatCurrency(amount) {
      if (!amount && amount !== 0) return '0 XOF'
      return new Intl.NumberFormat('fr-FR', {
        style: 'currency',
        currency: 'XOF',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0
      }).format(amount)
    },

    formatPercentage(value) {
      return `${Number(value).toFixed(1)}%`
    }
  }
})
