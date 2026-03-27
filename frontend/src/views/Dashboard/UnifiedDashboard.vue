<template>
  <div class="p-6 space-y-8 bg-gray-50 min-h-screen">
    <!-- Header -->
    <div class="flex justify-between items-start">
      <div>
        <h1 class="text-3xl font-black text-gray-900">Dashboard {{ roleTitle }}</h1>
        <p class="text-gray-500 font-medium">Vue d'ensemble des performances et opérations</p>
      </div>
      <div class="flex gap-3">
        <button @click="exportReport" class="px-4 py-2 bg-white border border-gray-200 text-gray-700 rounded-xl font-bold hover:bg-gray-50 transition-all shadow-sm flex items-center gap-2">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" class="w-5 h-5">
            <path stroke-linecap="round" stroke-linejoin="round" d="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5M16.5 12 12 16.5m0 0L7.5 12m4.5 4.5V3" />
          </svg>
          Exporter Rapport
        </button>
        <button @click="router.push({ name: 'CampaignCreate' })" class="px-4 py-2 bg-green-600 text-white rounded-xl font-bold hover:bg-green-700 transition-all shadow-lg shadow-green-100 flex items-center gap-2">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" class="w-5 h-5">
            <path stroke-linecap="round" stroke-linejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
          </svg>
          Nouvelle Campagne
        </button>
      </div>
    </div>

    <!-- KPIs Principaux -->
    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      <DynamicKpiCard 
        title="Total Animaux" 
        :value="dashboardStore.kpis.totalAnimals" 
        subtitle="Toutes espèces confondues" 
        variant="blue"
      />
      <DynamicKpiCard 
        title="Campagnes Actives" 
        :value="dashboardStore.kpis.activeCampaigns" 
        :subtitle="`${dashboardStore.kpis.totalCampaigns} au total`" 
        variant="green"
        :trend="dashboardStore.trends.revenueGrowth"
      />
      <DynamicKpiCard 
        title="ROI Global" 
        :value="`${dashboardStore.kpis.roi?.toFixed(1) || 0}%`" 
        subtitle="Retour sur investissement" 
        variant="purple"
        :trend="dashboardStore.trends.revenueGrowth"
      />
      <DynamicKpiCard 
        title="Taux Mortalité" 
        :value="`${dashboardStore.kpis.mortalityRate?.toFixed(1) || 0}%`" 
        subtitle="Objectif: < 5%" 
        :variant="dashboardStore.kpis.mortalityRate > 5 ? 'red' : 'yellow'"
      />
    </div>

    <!-- Sections principales -->
    <div class="grid grid-cols-1 xl:grid-cols-3 gap-8">
      <!-- Campagnes actives -->
      <div class="xl:col-span-2 space-y-6">
        <div class="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div class="p-6 border-b border-gray-50 flex items-center justify-between">
            <h2 class="text-xl font-bold text-gray-800">Campagnes Actives</h2>
            <span class="px-3 py-1 bg-green-100 text-green-700 text-xs font-bold rounded-full">
              {{ activeCampaigns.length }} en cours
            </span>
          </div>
          <div class="overflow-x-auto">
            <table class="w-full text-left">
              <thead class="bg-gray-50">
                <tr class="text-gray-400 text-[10px] uppercase font-bold tracking-wider">
                  <th class="px-6 py-4">Campagne</th>
                  <th class="px-6 py-4">Progression</th>
                  <th class="px-6 py-4">ROI</th>
                  <th class="px-6 py-4">Statut</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-gray-50">
                <tr v-for="campaign in activeCampaigns.slice(0, 5)" :key="campaign.id" class="hover:bg-gray-50">
                  <td class="px-6 py-4">
                    <div>
                      <p class="font-bold text-gray-700">{{ campaign.name }}</p>
                      <p class="text-xs text-gray-500">{{ campaign.department }}</p>
                    </div>
                  </td>
                  <td class="px-6 py-4">
                    <div class="w-full bg-gray-100 rounded-full h-2">
                      <div class="bg-green-500 h-2 rounded-full" :style="{ width: `${campaign.progress}%` }"></div>
                    </div>
                    <span class="text-xs text-gray-400">{{ campaign.progress }}%</span>
                  </td>
                  <td class="px-6 py-4">
                    <span class="font-bold" :class="campaign.roi >= 0 ? 'text-green-600' : 'text-red-600'">
                      {{ campaign.roi.toFixed(1) }}%
                    </span>
                  </td>
                  <td class="px-6 py-4">
                    <span class="px-2 py-1 text-xs font-bold rounded-full" 
                          :class="campaign.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'">
                      {{ campaign.status }}
                    </span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <!-- Performance par département -->
        <div class="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <h2 class="text-xl font-bold text-gray-800 mb-6">Performance par Département</h2>
          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div v-for="(stats, name) in dashboardStore.departmentStats" :key="name" 
                 class="p-4 rounded-xl border border-gray-100 bg-gray-50/50 hover:bg-gray-100 transition-colors">
              <p class="text-xs font-bold text-gray-400 uppercase mb-2">{{ name }}</p>
              <div class="space-y-2">
                <div class="flex justify-between">
                  <span class="text-sm text-gray-600">Animaux</span>
                  <span class="font-bold text-gray-800">{{ stats.animals }}</span>
                </div>
                <div class="flex justify-between">
                  <span class="text-sm text-gray-600">Revenus</span>
                  <span class="font-bold text-green-600">{{ formatCurrency(stats.revenue) }}</span>
                </div>
                <div class="flex justify-between">
                  <span class="text-sm text-gray-600">Dépenses</span>
                  <span class="font-bold text-red-600">{{ formatCurrency(stats.expenses) }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Sidebar -->
      <div class="space-y-6">
        <!-- Alertes récentes -->
        <div class="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <div class="flex items-center justify-between mb-4">
            <h2 class="text-lg font-bold text-gray-800">Alertes Récentes</h2>
            <router-link to="/alerts" class="text-xs font-bold text-blue-600 hover:underline">Tout voir</router-link>
          </div>
          <div class="space-y-3">
            <div v-for="alert in dashboardStore.alerts.slice(0, 4)" :key="alert.id" class="flex gap-3">
              <div :class="[
                'w-2 h-2 rounded-full mt-2',
                alert.severity === 'critical' ? 'bg-red-500' : 
                alert.severity === 'warning' ? 'bg-yellow-500' : 'bg-blue-500'
              ]"></div>
              <div class="flex-1">
                <p class="text-xs font-bold text-gray-700">{{ alert.message || alert }}</p>
                <p class="text-[10px] text-gray-400">{{ formatDate(alert.createdAt) }}</p>
              </div>
            </div>
          </div>
        </div>

        <!-- Statistiques rapides -->
        <div class="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <h2 class="text-lg font-bold text-gray-800 mb-4">Statistiques Rapides</h2>
          <div class="space-y-4">
            <div class="flex justify-between items-center">
              <span class="text-sm text-gray-600">Budget Total</span>
              <span class="font-bold text-gray-800">{{ formatCurrency(dashboardStore.kpis.totalBudget) }}</span>
            </div>
            <div class="flex justify-between items-center">
              <span class="text-sm text-gray-600">Budget Utilisé</span>
              <span class="font-bold text-orange-600">{{ formatCurrency(dashboardStore.kpis.usedBudget) }}</span>
            </div>
            <div class="flex justify-between items-center">
              <span class="text-sm text-gray-600">Valeur Stock</span>
              <span class="font-bold text-blue-600">{{ formatCurrency(dashboardStore.kpis.totalStockValue) }}</span>
            </div>
            <div class="flex justify-between items-center">
              <span class="text-sm text-gray-600">Marge Bénéfice</span>
              <span class="font-bold" :class="dashboardStore.profitMargin >= 0 ? 'text-green-600' : 'text-red-600'">
                {{ dashboardStore.profitMargin.toFixed(1) }}%
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useDashboardStore } from '../../stores/dashboard.store.js'
import DynamicKpiCard from '../../components/dashboard/DynamicKpiCard.vue'

const props = defineProps({
  role: {
    type: String,
    default: 'admin'
  }
})

const router = useRouter()
const dashboardStore = useDashboardStore()

const roleTitle = computed(() => {
  const titles = {
    admin: 'Administrateur',
    manager: 'Gérant',
    veterinaire: 'Vétérinaire',
    agent: 'Agent',
    comptable: 'Comptable'
  }
  return titles[props.role] || 'Utilisateur'
})

const criticalAlerts = computed(() => dashboardStore.criticalAlerts)
const activeCampaigns = computed(() => dashboardStore.campaignPerformance.filter(c => c.status === 'active'))

const formatCurrency = (value) => {
  return dashboardStore.formatCurrency(value)
}

const formatDate = (date) => {
  if (!date) return ''
  return new Date(date).toLocaleDateString('fr-FR', { 
    day: 'numeric', 
    month: 'short', 
    hour: '2-digit', 
    minute: '2-digit' 
  })
}

const exportReport = () => {
  console.log("Exportation du rapport...")
  window.print()
}

onMounted(async () => {
  await dashboardStore.fetchDashboardKPIs()
})
</script>
