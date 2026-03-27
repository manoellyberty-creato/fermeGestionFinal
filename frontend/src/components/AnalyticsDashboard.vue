<template>
  <div class="p-6 space-y-6">
    <!-- Header -->
    <div class="flex justify-between items-center">
      <div>
        <h1 class="text-2xl font-black text-slate-900">Tableau de Bord Analytique</h1>
        <p class="text-slate-500">Vue d'ensemble des performances financières et opérationnelles</p>
      </div>
      <div class="flex gap-3">
        <select v-model="period" @change="analyticsStore.setPeriod(parseInt($event.target.value))" class="px-4 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none">
          <option value="7">7 derniers jours</option>
          <option value="30">30 derniers jours</option>
          <option value="90">3 derniers mois</option>
          <option value="365">Dernière année</option>
        </select>
        <button @click="refreshData" :disabled="loading" class="px-4 py-2 bg-blue-600 text-white rounded-xl hover:bg-blue-700 disabled:opacity-50 flex items-center gap-2">
          <svg v-if="loading" class="w-4 h-4 animate-spin" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"></path>
          </svg>
          <svg v-else class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"></path>
          </svg>
          Actualiser
        </button>
      </div>
    </div>

    <!-- Message d'erreur -->
    <div v-if="error" class="bg-red-50 border border-red-200 rounded-xl p-4 flex items-center gap-3">
      <svg class="w-5 h-5 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.732-.833-2.502 0L4.314 16.5c-.77.833.192 2.5 1.732 2.5z"></path>
      </svg>
      <div>
        <p class="text-red-800 font-medium">Erreur de chargement</p>
        <p class="text-red-600 text-sm">{{ error }}</p>
      </div>
    </div>

    <!-- État de chargement -->
    <div v-if="loading && !analyticsStore.data" class="flex justify-center items-center py-20">
      <div class="text-center">
        <svg class="w-8 h-8 animate-spin text-blue-600 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"></path>
        </svg>
        <p class="text-slate-600">Chargement des données analytiques...</p>
      </div>
    </div>

    <!-- Contenu principal -->
    <div v-else-if="analyticsStore.data">

    <!-- KPI Cards -->
    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      <div class="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-sm font-medium text-slate-600">Revenus Totaux</p>
            <p class="text-2xl font-bold text-emerald-600">{{ formatCurrency(totalRevenue) }}</p>
            <div class="flex items-center gap-1 mt-2">
              <svg v-if="revenueTrend > 0" class="w-4 h-4 text-emerald-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"></path>
              </svg>
              <svg v-else class="w-4 h-4 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 17h8m0 0V9m0 8l-8-8-4 4-6-6"></path>
              </svg>
              <span :class="revenueTrend > 0 ? 'text-emerald-600' : 'text-red-600'" class="text-sm font-medium">
                {{ Math.abs(revenueTrend) }}%
              </span>
            </div>
          </div>
          <div class="p-3 bg-emerald-100 rounded-xl">
            <svg class="w-6 h-6 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
            </svg>
          </div>
        </div>
      </div>

      <div class="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-sm font-medium text-slate-600">Dépenses Totales</p>
            <p class="text-2xl font-bold text-red-600">{{ formatCurrency(totalExpenses) }}</p>
            <div class="flex items-center gap-1 mt-2">
              <svg v-if="expenseTrend < 0" class="w-4 h-4 text-emerald-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 17h8m0 0V9m0 8l-8-8-4 4-6-6"></path>
              </svg>
              <svg v-else class="w-4 h-4 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"></path>
              </svg>
              <span :class="expenseTrend < 0 ? 'text-emerald-600' : 'text-red-600'" class="text-sm font-medium">
                {{ Math.abs(expenseTrend) }}%
              </span>
            </div>
          </div>
          <div class="p-3 bg-red-100 rounded-xl">
            <svg class="w-6 h-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 14l2 2 4-4m6-2a9 9 0 11-18 0 9 9 0 0118 0z"></path>
            </svg>
          </div>
        </div>
      </div>

      <div class="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-sm font-medium text-slate-600">Valeur du Stock</p>
            <p class="text-2xl font-bold text-blue-600">{{ formatCurrency(stockValue) }}</p>
            <div class="flex items-center gap-1 mt-2">
              <svg v-if="stockTrend > 0" class="w-4 h-4 text-emerald-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"></path>
              </svg>
              <svg v-else class="w-4 h-4 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 17h8m0 0V9m0 8l-8-8-4 4-6-6"></path>
              </svg>
              <span :class="stockTrend > 0 ? 'text-emerald-600' : 'text-red-600'" class="text-sm font-medium">
                {{ Math.abs(stockTrend) }}%
              </span>
            </div>
          </div>
          <div class="p-3 bg-blue-100 rounded-xl">
            <svg class="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"></path>
            </svg>
          </div>
        </div>
      </div>

      <div class="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-sm font-medium text-slate-600">Taux de Mortalité</p>
            <p class="text-2xl font-bold text-amber-600">{{ mortalityRate }}%</p>
            <div class="flex items-center gap-1 mt-2">
              <svg v-if="mortalityTrend < 0" class="w-4 h-4 text-emerald-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 17h8m0 0V9m0 8l-8-8-4 4-6-6"></path>
              </svg>
              <svg v-else class="w-4 h-4 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"></path>
              </svg>
              <span :class="mortalityTrend < 0 ? 'text-emerald-600' : 'text-red-600'" class="text-sm font-medium">
                {{ Math.abs(mortalityTrend) }}%
              </span>
            </div>
          </div>
          <div class="p-3 bg-amber-100 rounded-xl">
            <svg class="w-6 h-6 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"></path>
            </svg>
          </div>
        </div>
      </div>
    </div>

    <!-- Graphiques -->
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <!-- Graphique des fluctuations financières -->
      <div class="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
        <h3 class="text-lg font-black text-slate-900 mb-4">Fluctuations Financières</h3>
        <div class="h-80">
          <canvas ref="financeChart"></canvas>
        </div>
      </div>

      <!-- Graphique des stocks -->
      <div class="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
        <h3 class="text-lg font-black text-slate-900 mb-4">Évolution des Stocks</h3>
        <div class="h-80">
          <canvas ref="stockChart"></canvas>
        </div>
      </div>
    </div>

    <!-- Taux de mortalité par campagne -->
    <div class="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
      <h3 class="text-lg font-black text-slate-900 mb-4">Taux de Mortalité par Campagne</h3>
      <div class="h-80">
        <canvas ref="mortalityChart"></canvas>
      </div>
    </div>

    <!-- Tableau détaillé -->
    <div class="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
      <h3 class="text-lg font-black text-slate-900 mb-4">Détail par Campagne</h3>
      <div class="overflow-x-auto">
        <table class="w-full text-left">
          <thead>
            <tr class="border-b border-slate-200">
              <th class="pb-3 text-sm font-medium text-slate-600">Campagne</th>
              <th class="pb-3 text-sm font-medium text-slate-600 text-right">Revenus</th>
              <th class="pb-3 text-sm font-medium text-slate-600 text-right">Dépenses</th>
              <th class="pb-3 text-sm font-medium text-slate-600 text-right">Stock</th>
              <th class="pb-3 text-sm font-medium text-slate-600 text-right">Mortalité</th>
              <th class="pb-3 text-sm font-medium text-slate-600 text-right">ROI</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="campaign in campaignAnalytics" :key="campaign.id" class="border-b border-slate-100 hover:bg-slate-50">
              <td class="py-3 font-medium text-slate-900">{{ campaign.name }}</td>
              <td class="py-3 text-right text-emerald-600 font-medium">{{ formatCurrency(campaign.revenue) }}</td>
              <td class="py-3 text-right text-red-600 font-medium">{{ formatCurrency(campaign.expenses) }}</td>
              <td class="py-3 text-right text-blue-600 font-medium">{{ formatCurrency(campaign.stockValue) }}</td>
              <td class="py-3 text-right text-amber-600 font-medium">{{ campaign.mortalityRate }}%</td>
              <td class="py-3 text-right font-medium" :class="campaign.roi >= 0 ? 'text-emerald-600' : 'text-red-600'">
                {{ campaign.roi }}%
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed, watch } from 'vue'
import { useAnalyticsStore } from '@/stores/analytics.store.js'
import { Chart, registerables } from 'chart.js'

// Enregistrer les composants Chart.js
Chart.register(...registerables)

const analyticsStore = useAnalyticsStore()

// États
const financeChart = ref(null)
const stockChart = ref(null)
const mortalityChart = ref(null)

// Données calculées depuis le store
const loading = computed(() => analyticsStore.loading)
const error = computed(() => analyticsStore.error)
const period = computed(() => analyticsStore.period)

// KPIs depuis le store
const totalRevenue = computed(() => analyticsStore.kpis.totalRevenue)
const totalExpenses = computed(() => analyticsStore.kpis.totalExpenses)
const stockValue = computed(() => analyticsStore.kpis.totalStockValue)
const mortalityRate = computed(() => analyticsStore.kpis.overallMortalityRate)

// Tendances
const revenueTrend = computed(() => analyticsStore.kpis.revenueTrend)
const expenseTrend = computed(() => analyticsStore.kpis.expenseTrend)
const stockTrend = computed(() => 8.3) // Simulation
const mortalityTrend = computed(() => -2.1) // Simulation

// Analytics par campagne
const campaignAnalytics = computed(() => analyticsStore.campaignStats)

// Méthodes
const formatCurrency = (val) => {
  return analyticsStore.formatCurrency(val)
}

const refreshData = async () => {
  await analyticsStore.refreshData()
}

const updateCharts = () => {
  updateFinanceChart()
  updateStockChart()
  updateMortalityChart()
}

const updateFinanceChart = () => {
  if (!financeChart.value || !analyticsStore.financialFluctuations) return
  
  // Détruire le graphique existant s'il y en a un
  if (financeChart.value.chart) {
    financeChart.value.chart.destroy()
  }
  
  const ctx = financeChart.value.getContext('2d')
  const { months, revenueData, expenseData } = analyticsStore.financialFluctuations
  
  financeChart.value.chart = new Chart(ctx, {
    type: 'line',
    data: {
      labels: months,
      datasets: [
        {
          label: 'Revenus',
          data: revenueData,
          borderColor: 'rgb(34, 197, 94)',
          backgroundColor: 'rgba(34, 197, 94, 0.1)',
          tension: 0.4
        },
        {
          label: 'Dépenses',
          data: expenseData,
          borderColor: 'rgb(239, 68, 68)',
          backgroundColor: 'rgba(239, 68, 68, 0.1)',
          tension: 0.4
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: 'top'
        }
      },
      scales: {
        y: {
          beginAtZero: true,
          ticks: {
            callback: function(value) {
              return formatCurrency(value)
            }
          }
        }
      }
    }
  })
}

const updateStockChart = () => {
  if (!stockChart.value || !analyticsStore.stockEvolution) return
  
  // Détruire le graphique existant s'il y en a un
  if (stockChart.value.chart) {
    stockChart.value.chart.destroy()
  }
  
  const ctx = stockChart.value.getContext('2d')
  const { weeks, stockData } = analyticsStore.stockEvolution
  
  stockChart.value.chart = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: weeks,
      datasets: [{
        label: 'Valeur du Stock (XOF)',
        data: stockData,
        backgroundColor: 'rgba(59, 130, 246, 0.8)',
        borderColor: 'rgb(59, 130, 246)',
        borderWidth: 1
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          display: false
        }
      },
      scales: {
        y: {
          beginAtZero: true,
          ticks: {
            callback: function(value) {
              return formatCurrency(value)
            }
          }
        }
      }
    }
  })
}

const updateMortalityChart = () => {
  if (!mortalityChart.value || !analyticsStore.mortalityByCampaign) return
  
  // Détruire le graphique existant s'il y en a un
  if (mortalityChart.value.chart) {
    mortalityChart.value.chart.destroy()
  }
  
  const ctx = mortalityChart.value.getContext('2d')
  const campaignNames = analyticsStore.mortalityByCampaign.map(c => c.name)
  const mortalityData = analyticsStore.mortalityByCampaign.map(c => parseFloat(c.mortalityRate))
  
  mortalityChart.value.chart = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: campaignNames,
      datasets: [{
        label: 'Taux de Mortalité (%)',
        data: mortalityData,
        backgroundColor: mortalityData.map(rate => 
          rate > 10 ? 'rgba(239, 68, 68, 0.8)' : 
          rate > 5 ? 'rgba(245, 158, 11, 0.8)' : 
          'rgba(34, 197, 94, 0.8)'
        ),
        borderColor: mortalityData.map(rate => 
          rate > 10 ? 'rgb(239, 68, 68)' : 
          rate > 5 ? 'rgb(245, 158, 11)' : 
          'rgb(34, 197, 94)'
        ),
        borderWidth: 1
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          display: false
        }
      },
      scales: {
        y: {
          beginAtZero: true,
          max: 20,
          ticks: {
            callback: function(value) {
              return value + '%'
            }
          }
        }
      }
    }
  })
}

// Watchers
watch(() => analyticsStore.financialFluctuations, () => {
  updateCharts()
}, { deep: true })

// Lifecycle
onMounted(async () => {
  await refreshData()
})
</script>

<style scoped>
@keyframes spin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

.animate-spin {
  animation: spin 1s linear infinite;
}
</style>
