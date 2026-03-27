<script setup>
import { onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useManagerDashboard } from '../../stores/useManagerDashboard'
import OperationalKpiCard from '../../components/dashboard/OperationalKpiCard.vue'
import MortalityChart from '../../components/dashboard/MortalityChart.vue'

const router = useRouter()
const managerStore = useManagerDashboard()

const formatCurrency = (value) => {
  return new Intl.NumberFormat('fr-FR', {
    style: 'currency',
    currency: 'XOF',
    minimumFractionDigits: 0
  }).format(value || 0)
}

const handleCampaignChange = async () => {
  if (managerStore.selectedCampaign) {
    await managerStore.selectCampaign(managerStore.selectedCampaign)
  }
}

const exportReport = () => {
  // Logique d'exportation
  console.log("Exportation du rapport global...")
}

onMounted(() => {
  managerStore.fetchAll()
})
</script>

<template>
  <div class="p-6 space-y-8 bg-gray-50 min-h-screen">
    <!-- Header -->
    <div class="flex justify-between items-start">
      <div>
        <h1 class="text-3xl font-black text-gray-900 italic">DASHBOARD GÉRANT</h1>
        <p class="text-gray-500 font-medium">Vue de pilotage des campagnes assignées</p>
      </div>
      <div class="flex gap-3">
        <button 
          @click="exportReport"
          class="px-4 py-2 bg-white border border-gray-200 text-gray-700 rounded-xl font-bold hover:bg-gray-50 transition-all shadow-sm flex items-center gap-2"
        >
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" class="w-5 h-5">
            <path stroke-linecap="round" stroke-linejoin="round" d="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5M16.5 12 12 16.5m0 0L7.5 12m4.5 4.5V3" />
          </svg>
          Exporter Rapport
        </button>
        <button 
          @click="router.push('/campagnes')"
          class="px-4 py-2 bg-green-600 text-white rounded-xl font-bold hover:bg-green-700 transition-all shadow-lg shadow-green-100 flex items-center gap-2"
        >
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" class="w-5 h-5">
            <path stroke-linecap="round" stroke-linejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
          </svg>
          Nouvelle Campagne
        </button>
      </div>
    </div>

    <!-- Bannière alertes critiques -->
    <div v-if="managerStore.criticalAlerts.length > 0" class="relative overflow-hidden bg-red-600 text-white p-4 rounded-2xl shadow-xl animate-pulse">
      <div class="flex items-center gap-4">
        <div class="p-2 bg-red-500 rounded-lg animate-bounce">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" class="w-6 h-6">
            <path stroke-linecap="round" stroke-linejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126ZM12 15.75h.007v.008H12v-.008Z" />
          </svg>
        </div>
        <div>
          <h3 class="font-black uppercase tracking-wider">Alertes Critiques en Temps Réel</h3>
          <p class="text-red-100 font-medium">{{ managerStore.criticalAlerts[0].message }}</p>
        </div>
      </div>
    </div>

    <!-- 4 KPIs Principaux -->
    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      <div class="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
        <div class="flex justify-between items-start mb-4">
          <div class="p-3 bg-blue-50 rounded-2xl text-blue-600">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" class="w-6 h-6">
              <path stroke-linecap="round" stroke-linejoin="round" d="M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 0 1 3 19.875v-6.75ZM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 0 1-1.125-1.125V8.625ZM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 0 1-1.125-1.125V4.125Z" />
            </svg>
          </div>
          <span class="text-xs font-black text-blue-600 bg-blue-50 px-2 py-1 rounded-full">ACTIVES</span>
        </div>
        <h3 class="text-gray-500 font-bold text-sm uppercase tracking-wider">Campagnes Actives</h3>
        <p class="text-3xl font-black text-gray-900 mt-1">{{ managerStore.activeCampaignsCount }}</p>
      </div>

      <div class="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
        <div class="flex justify-between items-start mb-4">
          <div class="p-3 bg-green-50 rounded-2xl text-green-600">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" class="w-6 h-6">
              <path stroke-linecap="round" stroke-linejoin="round" d="M15.362 5.214A8.252 8.252 0 0 1 12 21 8.25 8.25 0 0 1 6.038 7.047 8.287 8.287 0 0 0 9 9.601a8.983 8.983 0 0 1 3.361-6.867 8.21 8.21 0 0 0 3 2.48Z" />
              <path stroke-linecap="round" stroke-linejoin="round" d="M12 18a3.75 3.75 0 0 0 .495-7.467 5.99 5.99 0 0 0-1.925 3.546 5.974 5.974 0 0 1-2.133-1.001A3.75 3.75 0 0 0 12 18Z" />
            </svg>
          </div>
          <span class="text-xs font-black text-green-600 bg-green-50 px-2 py-1 rounded-full">STOCK</span>
        </div>
        <h3 class="text-gray-500 font-bold text-sm uppercase tracking-wider">Total Animaux</h3>
        <p class="text-3xl font-black text-gray-900 mt-1">{{ managerStore.totalAnimalsCount }}</p>
      </div>

      <div class="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
        <div class="flex justify-between items-start mb-4">
          <div class="p-3 bg-purple-50 rounded-2xl text-purple-600">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" class="w-6 h-6">
              <path stroke-linecap="round" stroke-linejoin="round" d="M9 12.75 11.25 15 15 9.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
            </svg>
          </div>
          <span class="text-xs font-black text-purple-600 bg-purple-50 px-2 py-1 rounded-full">OBJECTIFS</span>
        </div>
        <h3 class="text-gray-500 font-bold text-sm uppercase tracking-wider">Taux Réussite</h3>
        <p class="text-3xl font-black text-gray-900 mt-1">{{ managerStore.successRate }}%</p>
      </div>

      <div class="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
        <div class="flex justify-between items-start mb-4">
          <div class="p-3 bg-orange-50 rounded-2xl text-orange-600">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" class="w-6 h-6">
              <path stroke-linecap="round" stroke-linejoin="round" d="M12 6v12m-3-2.818.879.659c1.171.879 3.07.879 4.242 0 1.172-.879 1.172-2.303 0-3.182C13.536 12.219 12.768 12 12 12c-.725 0-1.45-.22-2.003-.659-1.106-.879-1.106-2.303 0-3.182s2.9-.879 4.006 0l.415.33M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
            </svg>
          </div>
          <span class="text-xs font-black text-orange-600 bg-orange-50 px-2 py-1 rounded-full">FINANCE</span>
        </div>
        <h3 class="text-gray-500 font-bold text-sm uppercase tracking-wider">Budget Moyen</h3>
        <p class="text-3xl font-black text-gray-900 mt-1">{{ formatCurrency(managerStore.averageBudget) }}</p>
      </div>
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
      <!-- Liste des campagnes assignées -->
      <div class="lg:col-span-2 space-y-6">
        <div class="bg-white p-6 rounded-3xl shadow-sm border border-gray-100">
          <div class="flex justify-between items-center mb-6">
            <h2 class="text-xl font-black text-gray-900 uppercase italic">Campagnes Assignées</h2>
            <div class="flex gap-2">
              <span class="w-3 h-3 bg-green-500 rounded-full animate-pulse"></span>
              <span class="text-xs font-bold text-gray-400">TEMPS RÉEL</span>
            </div>
          </div>

          <div class="space-y-4">
            <div 
              v-for="campaign in managerStore.campaigns" 
              :key="campaign._id"
              class="group p-4 bg-gray-50 rounded-2xl border border-transparent hover:border-green-200 hover:bg-white transition-all cursor-pointer"
              @click="router.push(`/campagnes/${campaign._id}`)"
            >
              <div class="flex justify-between items-center mb-3">
                <div>
                  <h4 class="font-black text-gray-900">{{ campaign.name }}</h4>
                  <p class="text-xs text-gray-400 font-bold uppercase">{{ campaign.type }} • {{ campaign.status }}</p>
                </div>
                <div class="text-right">
                  <span class="text-sm font-black text-green-600">{{ campaign.progress || 0 }}%</span>
                </div>
              </div>
              <div class="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
                <div 
                  class="h-full bg-green-500 transition-all duration-1000"
                  :style="{ width: `${campaign.progress || 0}%` }"
                ></div>
              </div>
            </div>
          </div>
        </div>

        <!-- Objectifs en cours -->
        <div class="bg-white p-6 rounded-3xl shadow-sm border border-gray-100">
          <h2 class="text-xl font-black text-gray-900 uppercase italic mb-6">Objectifs en Cours</h2>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div v-for="i in 2" :key="i" class="p-4 border border-gray-100 rounded-2xl">
              <div class="flex items-center gap-3 mb-3">
                <div class="w-10 h-10 bg-orange-100 rounded-xl flex items-center justify-center text-orange-600">
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" class="w-6 h-6">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M2.25 18 9 11.25l4.5 4.5L21.75 7M21.75 7h-6.75M21.75 7v6.75" />
                  </svg>
                </div>
                <div>
                  <h5 class="font-bold text-sm text-gray-900">Croissance Hebdomadaire</h5>
                  <p class="text-xs text-gray-400">Objectif: +500g/animal</p>
                </div>
              </div>
              <div class="flex justify-between items-end">
                <span class="text-xs font-bold text-gray-400">Progression</span>
                <span class="text-sm font-black text-orange-600">75%</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Sidebar droite -->
      <div class="space-y-8">
        <!-- Alertes Équipe -->
        <div class="bg-white p-6 rounded-3xl shadow-sm border border-gray-100">
          <h2 class="text-lg font-black text-gray-900 uppercase italic mb-6">Alertes Équipe</h2>
          <div class="space-y-4">
            <div v-if="managerStore.teamAlerts.length === 0" class="text-center py-8">
              <div class="text-blue-500 mb-2 flex justify-center">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" class="w-10 h-10">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M9.813 15.904 9 18.75l-.813-2.846a4.5 4.5 0 0 0-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 0 0 3.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 0 0 3.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 0 0-3.09 3.09ZM18.259 8.715 18 9.75l-.259-1.035a3.375 3.375 0 0 0-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 0 0 2.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 0 0 2.456 2.456L21.75 6l-1.035.259a3.375 3.375 0 0 0-2.456 2.456ZM16.894 20.567 16.5 22.25l-.394-1.683a2.625 2.625 0 0 0-1.923-1.923L12.5 18.25l1.683-.394a2.625 2.625 0 0 0 1.923-1.923L16.5 14.25l.394 1.683a2.625 2.625 0 0 0 1.923 1.923L20.5 18.25l-1.683.394a2.625 2.625 0 0 0-1.923 1.923Z" />
                </svg>
              </div>
              <p class="text-gray-400 font-bold text-sm">Aucune alerte en attente</p>
            </div>
            <div 
              v-for="alert in managerStore.teamAlerts" 
              :key="alert._id"
              class="flex gap-4 p-3 rounded-2xl bg-gray-50 border-l-4"
              :class="alert.severity === 'critical' ? 'border-red-500' : 'border-orange-500'"
            >
              <div class="text-gray-600">
                <svg v-if="alert.type === 'stock'" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" class="w-5 h-5">
                  <path stroke-linecap="round" stroke-linejoin="round" d="m21 7.5-9-5.25L3 7.5m18 0-9 5.25m9-5.25v9l-9 5.25M3 7.5l9 5.25M3 7.5v9l9 5.25m0-9v9" />
                </svg>
                <svg v-else-if="alert.type === 'health'" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" class="w-5 h-5">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M9 12.75 11.25 15 15 9.75M21 12c0 1.268-.63 2.39-1.593 3.068a3.745 3.745 0 0 1-1.043 3.296 3.745 3.745 0 0 1-3.296 1.043A3.745 3.745 0 0 1 12 21c-1.268 0-2.39-.63-3.068-1.593a3.746 3.746 0 0 1-3.296-1.043 3.745 3.745 0 0 1-1.043-3.296A3.745 3.745 0 0 1 3 12c0-1.268.63-2.39 1.593-3.068a3.745 3.745 0 0 1 1.043-3.296 3.746 3.746 0 0 1 3.296-1.043A3.746 3.746 0 0 1 12 3c1.268 0 2.39.63 3.068 1.593a3.746 3.746 0 0 1 3.296 1.043 3.746 3.746 0 0 1 1.043 3.296A3.745 3.745 0 0 1 21 12Z" />
                </svg>
                <svg v-else xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" class="w-5 h-5">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M12 6v12m-3-2.818.879.659c1.171.879 3.07.879 4.242 0 1.172-.879 1.172-2.303 0-3.182C13.536 12.219 12.768 12 12 12c-.725 0-1.45-.22-2.003-.659-1.106-.879-1.106-2.303 0-3.182s2.9-.879 4.006 0l.415.33M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
                </svg>
              </div>
              <div>
                <p class="text-sm font-bold text-gray-900">{{ alert.title }}</p>
                <p class="text-xs text-gray-500 mt-0.5">{{ alert.message }}</p>
              </div>
            </div>
          </div>
          <button @click="router.push('/alertes')" class="w-full mt-6 py-3 text-xs font-black text-gray-400 border-2 border-dashed border-gray-100 rounded-2xl hover:border-gray-200 hover:text-gray-600 transition-all uppercase tracking-widest">
            Voir toutes les alertes
          </button>
        </div>

        <!-- Actions Rapides -->
        <div class="bg-white p-6 rounded-3xl shadow-sm border border-gray-100">
          <h2 class="text-lg font-black text-gray-900 uppercase italic mb-6">Actions Rapides</h2>
          <div class="grid grid-cols-2 gap-4">
            <button @click="router.push('/campagnes')" class="p-4 bg-gray-50 rounded-2xl hover:bg-blue-50 transition-colors group flex flex-col items-center text-center">
              <div class="text-blue-500 mb-2 group-hover:scale-110 transition-transform">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" class="w-8 h-8">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M15.59 14.37a6 6 0 0 1-5.84 7.38v-4.8m5.84-2.58a14.98 14.98 0 0 0 6.16-12.12A14.98 14.98 0 0 0 9.631 8.41m5.96 5.96a14.926 14.926 0 0 1-5.841 2.58m-.119-8.54a6 6 0 0 0-7.381 5.84h4.8m2.581-5.84a14.927 14.927 0 0 0-2.58 5.84m2.699 2.7c-.103.021-.207.041-.311.06a15.09 15.09 0 0 1-2.448-2.448 14.9 14.9 0 0 1 .06-.312m-2.24 2.39a4.493 4.493 0 0 0-1.757 4.306 4.493 4.493 0 0 0 4.306-1.758M16.5 9a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0Z" />
                </svg>
              </div>
              <p class="text-xs font-black text-gray-700 uppercase">Nouvelle Campagne</p>
            </button>
            <button @click="router.push('/reports')" class="p-4 bg-gray-50 rounded-2xl hover:bg-green-50 transition-colors group flex flex-col items-center text-center">
              <div class="text-green-500 mb-2 group-hover:scale-110 transition-transform">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" class="w-8 h-8">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 0 1 3 19.875v-6.75ZM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 0 1-1.125-1.125V8.625ZM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 0 1-1.125-1.125V4.125Z" />
                </svg>
              </div>
              <p class="text-xs font-black text-gray-700 uppercase">Rapports</p>
            </button>
            <button @click="router.push('/finance')" class="p-4 bg-gray-50 rounded-2xl hover:bg-orange-50 transition-colors group flex flex-col items-center text-center">
              <div class="text-orange-500 mb-2 group-hover:scale-110 transition-transform">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" class="w-8 h-8">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M12 6v12m-3-2.818.879.659c1.171.879 3.07.879 4.242 0 1.172-.879 1.172-2.303 0-3.182C13.536 12.219 12.768 12 12 12c-.725 0-1.45-.22-2.003-.659-1.106-.879-1.106-2.303 0-3.182s2.9-.879 4.006 0l.415.33M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
                </svg>
              </div>
              <p class="text-xs font-black text-gray-700 uppercase">Budget</p>
            </button>
            <button @click="router.push('/users')" class="p-4 bg-gray-50 rounded-2xl hover:bg-purple-50 transition-colors group flex flex-col items-center text-center">
              <div class="text-purple-500 mb-2 group-hover:scale-110 transition-transform">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" class="w-8 h-8">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M15 19.128a9.38 9.38 0 0 0 2.625.372 9.337 9.337 0 0 0 4.121-.952 4.125 4.125 0 0 0-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 0 1 8.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0 1 11.964-3.07M12 6.375a3.375 3.375 0 1 1-6.75 0 3.375 3.375 0 0 1 6.75 0Zm8.25 2.25a2.625 2.625 0 1 1-5.25 0 2.625 2.625 0 0 1 5.25 0Z" />
                </svg>
              </div>
              <p class="text-xs font-black text-gray-700 uppercase">Équipe</p>
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.italic {
  font-style: italic;
}
</style>
