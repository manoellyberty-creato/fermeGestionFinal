import { defineStore } from 'pinia'
import api from '@/services/api.js'

export const useDashboardStore = defineStore('dashboard', {
  state: () => ({
    loading: false,
    error: null,
    kpis: {
      totalAnimals: 0,
      activeCampaigns: 0,
      totalCampaigns: 0,
      roi: 0,
      mortalityRate: 0,
      totalStockValue: 0,
      totalBudget: 0,
      usedBudget: 0,
      budgetUtilization: 0,
      totalRevenue: 0,
      totalExpenses: 0
    },
    departmentStats: {},
    alertStats: {
      critical: 0,
      warning: 0,
      info: 0
    },
    campaignPerformance: [],
    userStats: {
      total: 0,
      active: 0,
      byRole: {}
    },
    trends: {
      lastMonthRevenue: 0,
      lastMonthExpenses: 0,
      revenueGrowth: 0,
      expenseGrowth: 0
    },
    charts: {
      monthly: {
        labels: [],
        revenue: [],
        expenses: [],
        campaigns: []
      },
      categories: {}
    },
    alerts: []
  }),

  getters: {
    // KPIs calculés
    profitMargin: (state) => {
      if (state.kpis.totalRevenue === 0) return 0
      return ((state.kpis.totalRevenue - state.kpis.totalExpenses) / state.kpis.totalRevenue) * 100
    },

    budgetRemaining: (state) => {
      return state.kpis.totalBudget - state.kpis.usedBudget
    },

    criticalAlerts: (state) => {
      return state.alerts.filter(alert => alert.severity === 'critical')
    },

    bestPerformingDepartment: (state) => {
      const departments = Object.entries(state.departmentStats)
      if (departments.length === 0) return null
      
      return departments.reduce((best, [name, stats]) => {
        const roi = stats.expenses > 0 ? ((stats.revenue - stats.expenses) / stats.expenses) * 100 : 0
        const bestRoi = best[1].expenses > 0 ? ((best[1].revenue - best[1].expenses) / best[1].expenses) * 100 : 0
        return roi > bestRoi ? [name, stats] : best
      })
    },

    worstPerformingDepartment: (state) => {
      const departments = Object.entries(state.departmentStats)
      if (departments.length === 0) return null
      
      return departments.reduce((worst, [name, stats]) => {
        const roi = stats.expenses > 0 ? ((stats.revenue - stats.expenses) / stats.expenses) * 100 : 0
        const worstRoi = worst[1].expenses > 0 ? ((worst[1].revenue - worst[1].expenses) / worst[1].expenses) * 100 : 0
        return roi < worstRoi ? [name, stats] : worst
      })
    },

    topPerformingCampaigns: (state) => {
      return state.campaignPerformance
        .sort((a, b) => b.roi - a.roi)
        .slice(0, 5)
    },

    campaignsAtRisk: (state) => {
      return state.campaignPerformance.filter(campaign => 
        campaign.roi < 0 || campaign.progress > 80 && campaign.roi < 10
      )
    },

    // Statistiques par rôle
    roleDistribution: (state) => {
      return Object.entries(state.userStats.byRole).map(([role, count]) => ({
        role,
        count,
        percentage: state.userStats.total > 0 ? (count / state.userStats.total) * 100 : 0
      }))
    },

    // Tendances mensuelles
    monthlyGrowth: (state) => {
      const monthly = state.charts.monthly
      if (!monthly.revenue.length) return []
      
      return monthly.labels.map((label, index) => ({
        month: label,
        revenue: monthly.revenue[index] || 0,
        expenses: monthly.expenses[index] || 0,
        profit: (monthly.revenue[index] || 0) - (monthly.expenses[index] || 0)
      }))
    }
  },

  actions: {
    async fetchDashboardKPIs() {
      this.loading = true
      this.error = null

      try {
        console.log('🔄 Frontend - Récupération des KPIs dashboard...')
        
        // Récupérer les KPIs et les alertes en parallèle
        const [kpisResponse, alertsResponse] = await Promise.all([
          api.get('/dashboard/kpis'),
          api.get('/dashboard/alerts')
        ])
        
        if (kpisResponse.data.success) {
          console.log('✅ KPIs reçus:', kpisResponse.data.data.kpis)
          console.log(`- totalCampaigns: ${kpisResponse.data.data.kpis.totalCampaigns}`)
          console.log(`- activeCampaigns: ${kpisResponse.data.data.kpis.activeCampaigns}`)
          console.log(`- campaignPerformance length: ${kpisResponse.data.data.campaignPerformance?.length}`)
          
          this.setDashboardData(kpisResponse.data.data)
        } else {
          throw new Error(kpisResponse.data.message || 'Erreur lors du chargement des KPIs')
        }

        // Récupérer les alertes dynamiques
        if (alertsResponse.data.success) {
          this.alerts = alertsResponse.data.alerts
          this.alertStats = alertsResponse.data.alertStats
        } else {
          // Si les alertes dynamiques échouent, générer des alertes de démo
          this.generateDemoAlerts()
        }
        
      } catch (error) {
        console.error('❌ Erreur fetchDashboardKPIs:', error)
        this.error = error.message || 'Impossible de charger les données du dashboard'
        
        // Générer des données de démonstration en cas d'erreur
        console.log('🔄 Utilisation des données de démonstration...')
        this.generateDemoData()
        this.generateDemoAlerts()
      } finally {
        this.loading = false
      }
    },

    setDashboardData(data) {
      this.kpis = data.kpis
      this.departmentStats = data.departmentStats
      this.alertStats = data.alertStats
      this.campaignPerformance = data.campaignPerformance
      this.userStats = data.userStats
      this.trends = data.trends
      this.charts = data.charts
    },

    // Récupérer les alertes dynamiques
    async fetchDynamicAlerts() {
      this.loading = true
      this.error = null

      try {
        const response = await api.get('/dashboard/alerts')
        
        if (response.data.success) {
          this.alerts = response.data.alerts
          this.alertStats = response.data.alertStats
        } else {
          throw new Error(response.data.message || 'Erreur lors du chargement des alertes')
        }
      } catch (error) {
        console.error('Erreur fetchDynamicAlerts:', error)
        this.error = error.message || 'Impossible de charger les alertes'
        
        // Générer des alertes de démonstration en cas d'erreur
        this.generateDemoAlerts()
      } finally {
        this.loading = false
      }
    },

    // Générer des alertes de démonstration
    generateDemoAlerts() {
      this.alerts = [
        {
          id: 'demo-1',
          type: 'mortality',
          severity: 'critical',
          title: 'Taux de mortalité',
          message: 'Taux de mortalité critique : 8.5% (seuil: 5%)',
          campaignName: 'Élevage Poulet Chair',
          department: 'Volaille',
          createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000)
        },
        {
          id: 'demo-2',
          type: 'stock',
          severity: 'warning',
          title: 'Stock d\'aliments',
          message: 'Stock bas : 3 aliments en dessous du seuil d\'avertissement',
          campaignName: 'Vaccination Printemps',
          department: 'Bétail',
          createdAt: new Date(Date.now() - 4 * 60 * 60 * 1000)
        },
        {
          id: 'demo-3',
          type: 'budget',
          severity: 'info',
          title: 'Utilisation du budget',
          message: 'Budget utilisé : 65% (seuil d\'avertissement: 80%)',
          campaignName: 'Croissance Bétail',
          department: 'Bétail',
          createdAt: new Date(Date.now() - 6 * 60 * 60 * 1000)
        }
      ]
      
      this.alertStats = {
        critical: this.alerts.filter(a => a.severity === 'critical').length,
        warning: this.alerts.filter(a => a.severity === 'warning').length,
        info: this.alerts.filter(a => a.severity === 'info').length
      }
    },

    generateDemoData() {
      // Données de démonstration réalistes
      const demoData = {
        kpis: {
          totalAnimals: 1250,
          activeCampaigns: 3,
          totalCampaigns: 5,
          roi: 23.5,
          mortalityRate: 3.2,
          totalStockValue: 2800000,
          totalBudget: 15000000,
          usedBudget: 11200000,
          budgetUtilization: 74.7,
          totalRevenue: 18500000,
          totalExpenses: 15000000
        },
        departmentStats: {
          'Volaille': {
            campaigns: 3,
            animals: 800,
            revenue: 12000000,
            expenses: 9000000
          },
          'Bétail': {
            campaigns: 2,
            animals: 450,
            revenue: 6500000,
            expenses: 6000000
          }
        },
        alertStats: {
          critical: 2,
          warning: 5,
          info: 12
        },
        campaignPerformance: [
          {
            id: '1',
            name: 'Vaccination Printemps 2026',
            status: 'active',
            progress: 65,
            budget: 2000000,
            used: 1800000,
            roi: 15.5,
            animals: 150,
            department: 'Volaille'
          },
          {
            id: '2',
            name: 'Élevage Volaille Q1',
            status: 'active',
            progress: 85,
            budget: 3500000,
            used: 3200000,
            roi: 28.3,
            animals: 200,
            department: 'Volaille'
          },
          {
            id: '3',
            name: 'Croissance Bétail',
            status: 'active',
            progress: 45,
            budget: 2500000,
            used: 1100000,
            roi: 12.8,
            animals: 180,
            department: 'Bétail'
          },
          {
            id: '4',
            name: 'Production Laitière',
            status: 'completed',
            progress: 100,
            budget: 1500000,
            used: 1450000,
            roi: 35.2,
            animals: 120,
            department: 'Bétail'
          },
          {
            id: '5',
            name: 'Élevage Printemps',
            status: 'planned',
            progress: 15,
            budget: 1800000,
            used: 270000,
            roi: -5.3,
            animals: 95,
            department: 'Volaille'
          }
        ],
        userStats: {
          total: 15,
          active: 14,
          byRole: {
            admin: 2,
            manager: 3,
            veterinaire: 4,
            agent: 6
          }
        },
        trends: {
          lastMonthRevenue: 16500000,
          lastMonthExpenses: 14200000,
          revenueGrowth: 12.1,
          expenseGrowth: 5.6
        },
        charts: {
          monthly: {
            labels: ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Jun', 'Jul', 'Août', 'Sep', 'Oct', 'Nov', 'Déc'],
            revenue: [1200000, 1450000, 1380000, 1620000, 1550000, 1750000, 1850000, 1780000, 1920000, 2100000, 1980000, 2200000],
            expenses: [980000, 1120000, 1050000, 1280000, 1220000, 1380000, 1450000, 1420000, 1550000, 1680000, 1600000, 1750000],
            campaigns: [1, 2, 1, 3, 2, 2, 3, 2, 4, 3, 2, 3]
          },
          categories: {
            'Volaille': {
              campaigns: 6,
              animals: 800,
              revenue: 12000000,
              expenses: 9000000
            },
            'Bétail': {
              campaigns: 4,
              animals: 450,
              revenue: 6500000,
              expenses: 6000000
            }
          }
        }
      }
      
      this.setDashboardData(demoData)
    },

    async refreshData() {
      await this.fetchDashboardKPIs()
    },

    // Formatage utilitaire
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
    },

    // Méthodes héritées pour compatibilité
    async fetchAll() {
      await this.fetchDashboardKPIs()
    }
  }
})
