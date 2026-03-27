<script setup>
import { onMounted, computed, ref } from 'vue'
import { useDashboard } from '../../stores/useDashboard'
import { useAuthStore } from '../../stores/useAuth'
import { useCampaignStore } from '../../stores/campaign.store'
import { useTaskStore } from '../../stores/useTaskStore'
import KpiCard from '../../components/dashboard/KpiCard.vue'
import { useRouter } from 'vue-router'
import { notifySuccess, notifyError } from '../../utils/notifications'

const props = defineProps({
  role: {
    type: String,
    default: 'admin'
  }
})

const dashboardStore = useDashboard()
const authStore = useAuthStore()
const campaignStore = useCampaignStore()
const taskStore = useTaskStore()
const router = useRouter()

const criticalAlerts = computed(() => dashboardStore.dashboard.alerts?.filter(a => a.severity === 'critical') || [])
const activeCampaigns = computed(() => campaignStore.campaigns.filter(c => c.status === 'active') || [])
const selectedCampaign = ref(null)

onMounted(async () => {
  try {
    await dashboardStore.fetchAll()
    await campaignStore.fetchCampaigns()
    if (activeCampaigns.value.length > 0) {
      selectedCampaign.value = activeCampaigns.value[0]
    }
    if (props.role === 'admin' || props.role === 'manager') {
      await taskStore.fetchAllTasks()
    }
  } catch (err) {
    console.error('Erreur chargement dashboard:', err)
  }
})

const getProgress = (campaign) => {
  if (!campaign.startDate || !campaign.expectedEndDate) return 0
  const start = new Date(campaign.startDate).getTime()
  const end = new Date(campaign.expectedEndDate).getTime()
  const now = new Date().getTime()
  if (now < start) return 0
  if (now > end) return 100
  return Math.round(((now - start) / (end - start)) * 100)
}

const formatCurrency = (val) => {
  return new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'XOF', minimumFractionDigits: 0 }).format(val)
}

const navigateToCampaign = (id) => {
  router.push({ name: 'CampaignDetail', params: { id } })
}

const exportGlobalReport = () => {
  notifySuccess("Préparation du rapport global...")
  window.print()
}
</script>

<template>
  <div class="min-h-screen bg-gray-50 p-4 md:p-8 space-y-8 pb-20">
    <!-- Header & Actions Rapides -->
    <div class="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
      <div>
        <h1 class="text-3xl font-extrabold text-gray-900 tracking-tight">Dashboard {{ role === 'admin' ? 'Administrateur' : 'Gérant' }}</h1>
        <p class="text-gray-500 font-medium">Gestion globale et analyse en temps réel</p>
      </div>
      <div class="flex flex-wrap gap-3">
        <button @click="router.push('/campaigns/create')" class="flex-1 md:flex-none px-4 py-2.5 bg-green-600 hover:bg-green-700 text-white rounded-lg font-semibold shadow-sm transition-all flex items-center justify-center gap-2">
          <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fill-rule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clip-rule="evenodd" /></svg>
          Nouvelle Campagne
        </button>
        <button @click="exportGlobalReport" class="flex-1 md:flex-none px-4 py-2.5 bg-white border border-gray-200 hover:bg-gray-50 text-gray-700 rounded-lg font-semibold shadow-sm transition-all flex items-center justify-center gap-2">
          <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 text-gray-400" viewBox="0 0 20 20" fill="currentColor"><path fill-rule="evenodd" d="M6 2a2 2 0 00-2 2v12a2 2 0 002 2h8a2 2 0 002-2V7.414A2 2 0 0015.414 6L12 2.586A2 2 0 0010.586 2H6zm5 6a1 1 0 10-2 0v3.586l-1.293-1.293a1 1 0 10-1.414 1.414l3 3a1 1 0 001.414 0l3-3a1 1 0 00-1.414-1.414L11 11.586V8z" clip-rule="evenodd" /></svg>
          Rapport Global
        </button>
        <button @click="router.push('/alerts')" class="flex-1 md:flex-none px-4 py-2.5 bg-white border border-gray-200 hover:bg-gray-50 text-gray-700 rounded-lg font-semibold shadow-sm transition-all flex items-center justify-center gap-2">
          <div class="relative">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 text-gray-400" viewBox="0 0 20 20" fill="currentColor"><path d="M10 2a6 6 0 00-6 6v3.586l-.707.707A1 1 0 004 14h12a1 1 0 00.707-1.707L16 11.586V8a6 6 0 00-6-6zM10 18a3 3 0 01-3-3h6a3 3 0 01-3 3z" /></svg>
            <span v-if="criticalAlerts.length > 0" class="absolute -top-1 -right-1 flex h-3 w-3"><span class="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span><span class="relative inline-flex rounded-full h-3 w-3 bg-red-500"></span></span>
          </div>
          Alertes
        </button>
        <button @click="router.push('/budgets')" class="flex-1 md:flex-none px-4 py-2.5 bg-white border border-gray-200 hover:bg-gray-50 text-gray-700 rounded-lg font-semibold shadow-sm transition-all flex items-center justify-center gap-2">
          <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 text-gray-400" viewBox="0 0 20 20" fill="currentColor"><path d="M2 10a8 8 0 018-8v8h8a8 8 0 11-16 0z" /><path d="M12 2.252A8.001 8.001 0 0117.748 8H12V2.252z" /></svg>
          Budgets
        </button>
        <button @click="router.push('/users')" class="flex-1 md:flex-none px-4 py-2.5 bg-white border border-gray-200 hover:bg-gray-50 text-gray-700 rounded-lg font-semibold shadow-sm transition-all flex items-center justify-center gap-2">
          <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 text-gray-400" viewBox="0 0 20 20" fill="currentColor"><path d="M9 6a3 3 0 11-6 0 3 3 0 016 0zM17 6a3 3 0 11-6 0 3 3 0 016 0zM12.93 17c.046-.327.07-.66.07-1a6.97 6.97 0 00-1.5-4.33A5 5 0 0119 16v1h-6.07zM6 11a5 5 0 015 5v1H1v-1a5 5 0 015-5z" /></svg>
          Équipe
        </button>
      </div>
    </div>

    <!-- Bannière Alertes Critiques -->
    <div v-if="criticalAlerts.length > 0" class="bg-red-600 rounded-xl p-4 flex items-center justify-between text-white shadow-lg animate-pulse">
      <div class="flex items-center gap-3">
        <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
        <span class="font-bold">Alerte Critique : {{ criticalAlerts[0].message || criticalAlerts[0] }}</span>
      </div>
      <button @click="router.push('/alerts')" class="text-xs uppercase font-black bg-red-800 px-3 py-1 rounded-full hover:bg-red-900 transition-colors">Détails</button>
    </div>

    <!-- KPIs Globaux -->
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
      <KpiCard title="Total Animaux" :value="dashboardStore.kpis.totalAnimals" variant="blue" subtitle="Toutes espèces confondues" />
      <KpiCard title="Campagnes Actives" :value="dashboardStore.kpis.activeCampaigns" variant="green" :subtitle="`${dashboardStore.kpis.totalCampaigns} au total`" />
      <KpiCard title="ROI Global" :value="`${dashboardStore.kpis.roi?.toFixed(1) || 0}%`" variant="purple" subtitle="Retour sur investissement moyen" />
      <KpiCard title="Taux Mortalité" :value="`${dashboardStore.kpis.mortalityRate?.toFixed(1) || 0}%`" :variant="dashboardStore.kpis.mortalityRate > 5 ? 'red' : 'yellow'" subtitle="Objectif: < 5%" />
    </div>

    <div class="grid grid-cols-1 xl:grid-cols-3 gap-8">
      <!-- Liste des campagnes actives -->
      <div class="xl:col-span-2 space-y-6">
        <div class="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div class="p-6 border-b border-gray-50 flex items-center justify-between">
            <h2 class="text-xl font-bold text-gray-800">Campagnes Actives</h2>
            <span class="px-3 py-1 bg-green-100 text-green-700 text-xs font-bold rounded-full">{{ activeCampaigns.length }} en cours</span>
          </div>
          <div class="overflow-x-auto">
            <table class="w-full text-left border-collapse">
              <thead>
                <tr class="bg-gray-50/50 text-gray-400 text-[10px] uppercase font-bold tracking-wider">
                  <th class="px-6 py-4">Nom</th>
                  <th class="px-6 py-4">Progression</th>
                  <th class="px-6 py-4">Budget</th>
                  <th class="px-6 py-4">Action</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-gray-50">
                <tr v-for="camp in activeCampaigns" :key="camp._id" class="hover:bg-gray-50/50 transition-colors cursor-pointer" @click="selectedCampaign = camp">
                  <td class="px-6 py-4 font-bold text-gray-700">{{ camp.name }}</td>
                  <td class="px-6 py-4">
                    <div class="w-full bg-gray-100 rounded-full h-2">
                      <div class="bg-green-500 h-2 rounded-full transition-all duration-1000" :style="{ width: `${getProgress(camp)}%` }"></div>
                    </div>
                    <span class="text-[10px] text-gray-400 font-bold mt-1 block">{{ getProgress(camp) }}% complété</span>
                  </td>
                  <td class="px-6 py-4 text-sm font-medium text-gray-600">{{ formatCurrency(camp.budget) }}</td>
                  <td class="px-6 py-4">
                    <button @click.stop="navigateToCampaign(camp._id)" class="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors">
                      <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path d="M10 12a2 2 0 100-4 2 2 0 000 4z" /><path fill-rule="evenodd" d="M.458 10C1.732 5.943 5.522 3 10 3s8.268 2.943 9.542 7c-1.274 4.057-5.064 7-9.542 7S1.732 14.057.458 10zM14 10a4 4 0 11-8 0 4 4 0 018 0z" clip-rule="evenodd" /></svg>
                    </button>
                  </td>
                </tr>
                <tr v-if="activeCampaigns.length === 0">
                  <td colspan="4" class="px-6 py-10 text-center text-gray-400 font-medium">Aucune campagne active pour le moment</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <!-- Performance par département -->
        <div class="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <h2 class="text-xl font-bold text-gray-800 mb-6">Performance par Département</h2>
          <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div v-for="dept in dashboardStore.dashboard.departmentPerformance" :key="dept.name" class="p-4 rounded-xl border border-gray-100 bg-gray-50/50">
              <p class="text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">{{ dept.name }}</p>
              <div class="flex items-end justify-between">
                <div>
                  <p class="text-2xl font-black text-gray-800">{{ dept.animals }}</p>
                  <p class="text-[10px] text-gray-500 font-bold">Animaux actifs</p>
                </div>
                <div class="text-right">
                  <p class="text-sm font-bold" :class="dept.roi >= 0 ? 'text-green-600' : 'text-red-600'">{{ dept.roi >= 0 ? '+' : '' }}{{ dept.roi }}% ROI</p>
                  <p class="text-[10px] text-gray-400 font-medium">Rentabilité</p>
                </div>
              </div>
            </div>
            <!-- Mock data if empty -->
            <template v-if="!dashboardStore.dashboard.departmentPerformance?.length">
              <div class="p-4 rounded-xl border border-gray-100 bg-gray-50/50">
                <p class="text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Volaille</p>
                <p class="text-2xl font-black text-gray-300">N/A</p>
              </div>
              <div class="p-4 rounded-xl border border-gray-100 bg-gray-50/50">
                <p class="text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Bétail</p>
                <p class="text-2xl font-black text-gray-300">N/A</p>
              </div>
              <div class="p-4 rounded-xl border border-gray-100 bg-gray-50/50">
                <p class="text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Pisciculture</p>
                <p class="text-2xl font-black text-gray-300">N/A</p>
              </div>
            </template>
          </div>
        </div>
      </div>

      <!-- Side Content: Campagne Sélectionnée & Alertes Récentes -->
      <div class="space-y-8">
        <!-- Campagne sélectionnée card -->
        <div v-if="selectedCampaign" class="bg-gradient-to-br from-green-600 to-green-700 rounded-2xl p-6 text-white shadow-xl shadow-green-100">
          <div class="flex justify-between items-start mb-6">
            <div>
              <p class="text-green-200 text-xs font-bold uppercase tracking-widest mb-1">Focus Campagne</p>
              <h3 class="text-2xl font-black">{{ selectedCampaign.name }}</h3>
            </div>
            <span class="px-2 py-1 bg-white/20 rounded text-[10px] font-bold uppercase">Objectifs</span>
          </div>
          <div class="space-y-4">
            <div v-if="selectedCampaign.goal" class="flex items-center gap-3">
              <div class="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center text-xs">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" class="w-4 h-4 text-white">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M9 12.75 11.25 15 15 9.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
                </svg>
              </div>
              <div>
                <p class="text-[10px] text-green-200 font-bold uppercase">Cible Production</p>
                <p class="text-sm font-bold">{{ selectedCampaign.goal }}</p>
              </div>
            </div>
            <div class="flex items-center gap-3">
              <div class="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center text-xs">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" class="w-4 h-4 text-white">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M12 6v12m-3-2.818.879.659c1.171.879 3.07.879 4.242 0 1.172-.879 1.172-2.303 0-3.182C13.536 12.219 12.768 12 12 12c-.725 0-1.45-.22-2.003-.659-1.106-.879-1.106-2.303 0-3.182s2.9-.879 4.006 0l.415.33M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
                </svg>
              </div>
              <div>
                <p class="text-[10px] text-green-200 font-bold uppercase">Budget Alloué</p>
                <p class="text-sm font-bold">{{ formatCurrency(selectedCampaign.budget) }}</p>
              </div>
            </div>
            <div class="flex items-center gap-3">
              <div class="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center text-xs">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" class="h-4 w-4 text-white">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 0 1 2.25-2.25h13.5A2.25 2.25 0 0 1 21 7.5v11.25m-18 0A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75m-18 0v-7.5A2.25 2.25 0 0 1 5.25 9h13.5A2.25 2.25 0 0 1 21 11.25v7.5" />
                </svg>
              </div>
              <div>
                <p class="text-[10px] text-green-200 font-bold uppercase">Date Fin Prévue</p>
                <p class="text-sm font-bold">{{ new Date(selectedCampaign.expectedEndDate).toLocaleDateString() }}</p>
              </div>
            </div>
          </div>
          <button @click="navigateToCampaign(selectedCampaign._id)" class="w-full mt-6 py-2.5 bg-white text-green-700 rounded-xl font-bold text-sm hover:bg-green-50 transition-colors shadow-lg">Gérer cette campagne</button>
        </div>

        <!-- Alertes récentes -->
        <div class="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div class="p-6 border-b border-gray-50 flex items-center justify-between">
            <h2 class="text-lg font-bold text-gray-800">Alertes Récentes</h2>
            <router-link to="/alerts" class="text-xs font-bold text-blue-600 hover:underline">Tout voir</router-link>
          </div>
          <div class="p-6 space-y-4">
            <div v-for="alert in dashboardStore.dashboard.alerts?.slice(0, 5)" :key="alert._id" class="flex gap-4 group">
              <div class="mt-1">
                <div :class="[
                  'w-2 h-2 rounded-full',
                  alert.severity === 'critical' ? 'bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.5)]' : 
                  alert.severity === 'warning' ? 'bg-yellow-500' : 'bg-blue-500'
                ]"></div>
              </div>
              <div>
                <p class="text-xs font-bold text-gray-700 group-hover:text-blue-600 transition-colors">{{ alert.message || alert }}</p>
                <p v-if="alert.createdAt" class="text-[10px] text-gray-400 font-medium">{{ new Date(alert.createdAt).toLocaleString() }}</p>
              </div>
            </div>
            <div v-if="!dashboardStore.dashboard.alerts?.length" class="text-center py-4">
              <p class="text-sm text-gray-400 font-medium">Aucune alerte récente</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.tracking-tight { letter-spacing: -0.025em; }
</style>