<script setup>
import { ref, onMounted, computed, watch } from 'vue'
import { useAlertStore } from '@/stores/useAlertStore'
import { useCampaignStore } from '@/stores/campaign.store'
import { useDepartmentStore } from '@/stores/useDepartmentStore'
import { useAuthStore } from '@/stores/useAuth'
import { userService } from '@/services/user.service'
import { notifySuccess, notifyError, notifyWarning } from '@/utils/notifications'
import Swal from 'sweetalert2'

const alertStore = useAlertStore()
const campaignStore = useCampaignStore()
const departmentStore = useDepartmentStore()
const authStore = useAuthStore()

// États locaux
const users = ref([])
const activeTab = ref('active') // 'active' ou 'resolved'

// Chargement initial
onMounted(async () => {
  await Promise.all([
    alertStore.fetchAlerts(),
    campaignStore.fetchCampaigns(),
    departmentStore.fetchDepartments()
  ])
  
  if (authStore.user?.role === 'admin') {
    alertStore.fetchThresholds()
    try {
      const allUsers = await userService.getAll()
      users.value = allUsers || []
    } catch (err) {
      console.error('Erreur chargement utilisateurs:', err)
    }
  }

  // Simulation temps réel pour nouvelles alertes critiques
  // (À remplacer par un WebSocket si disponible)
  setInterval(() => {
    const unreadCritical = alertStore.alerts.find(a => a.urgency === 'critical' && a.status === 'new' && !a.notified)
    if (unreadCritical) {
      notifyWarning(`ALERTE CRITIQUE : ${unreadCritical.message}`)
      unreadCritical.notified = true // Empêcher la notification multiple en session locale
    }
  }, 5000)
})

// Alertes filtrées
const filteredAlerts = computed(() => {
  return alertStore.alerts.filter(alert => {
    // Onglet actif
    if (activeTab.value === 'active' && alert.status === 'resolved') return false
    if (activeTab.value === 'resolved' && alert.status !== 'resolved') return false

    // Filtres
    if (alertStore.filters.status !== 'all' && alert.status !== alertStore.filters.status) return false
    if (alertStore.filters.urgency !== 'all' && alert.urgency !== alertStore.filters.urgency) return false
    if (alertStore.filters.type !== 'all' && alert.type !== alertStore.filters.type) return false
    if (alertStore.filters.campaignId !== 'all' && alert.campaignId !== alertStore.filters.campaignId) return false
    if (alertStore.filters.department !== 'all' && alert.department?._id !== alertStore.filters.department) return false
    
    return true
  })
})

// Actions
const handleResolve = async (alertId) => {
  const result = await Swal.fire({
    title: 'Résoudre l\'alerte ?',
    text: "Voulez-vous marquer cette alerte comme résolue ?",
    icon: 'question',
    showCancelButton: true,
    confirmButtonText: 'Oui, résoudre',
    cancelButtonText: 'Annuler'
  })

  if (result.isConfirmed) {
    try {
      await alertStore.resolveAlertAction(alertId)
      notifySuccess("Alerte résolue")
    } catch (error) {
      notifyError(error.message)
    }
  }
}

const handleAssign = async (alert) => {
  const { value: userId } = await Swal.fire({
    title: 'Assigner l\'alerte',
    input: 'select',
    inputOptions: Object.fromEntries(users.value.map(u => [u._id, `${u.name} (${u.role})`])),
    inputPlaceholder: 'Sélectionner un utilisateur',
    showCancelButton: true,
    confirmButtonText: 'Assigner'
  })

  if (userId) {
    try {
      await alertStore.assignAlertToUser(alert._id, userId)
      notifySuccess("Alerte assignée")
    } catch (error) {
      notifyError(error.message)
    }
  }
}

const openThresholdConfig = async () => {
  const thresholdList = alertStore.thresholds.map(t => `
    <div class="mb-4 text-left border-b pb-2">
      <p class="font-bold uppercase text-xs text-blue-600">${t.type}</p>
      <div class="flex gap-4 mt-2">
        <div>
          <label class="text-[10px] block">Warning (${t.unit})</label>
          <input type="number" id="warn-${t.type}" value="${t.warningValue}" class="border rounded px-2 py-1 w-20">
        </div>
        <div>
          <label class="text-[10px] block">Critique (${t.unit})</label>
          <input type="number" id="crit-${t.type}" value="${t.criticalValue}" class="border rounded px-2 py-1 w-20">
        </div>
      </div>
    </div>
  `).join('')

  const { value: formValues } = await Swal.fire({
    title: 'Configuration des seuils',
    html: `<div class="max-h-96 overflow-y-auto">${thresholdList}</div>`,
    focusConfirm: false,
    showCancelButton: true,
    confirmButtonText: 'Sauvegarder',
    preConfirm: () => {
      return alertStore.thresholds.map(t => ({
        type: t.type,
        warningValue: Number(document.getElementById(`warn-${t.type}`).value),
        criticalValue: Number(document.getElementById(`crit-${t.type}`).value)
      }))
    }
  })

  if (formValues) {
    try {
      await Promise.all(formValues.map(v => alertStore.updateThresholdAction(v.type, v)))
      notifySuccess("Seuils mis à jour")
    } catch (error) {
      notifyError("Erreur lors de la mise à jour")
    }
  }
}

const urgencyClass = (urgency) => {
  switch (urgency) {
    case 'critical': return 'bg-red-100 text-red-700 border-red-200'
    case 'high': return 'bg-orange-100 text-orange-700 border-orange-200'
    case 'medium': return 'bg-yellow-100 text-yellow-700 border-yellow-200'
    case 'low': return 'bg-blue-100 text-blue-700 border-blue-200'
    default: return 'bg-gray-100 text-gray-700'
  }
}

const typeIcon = (type) => {
  switch (type) {
    case 'stock': return `
      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" class="w-6 h-6">
        <path stroke-linecap="round" stroke-linejoin="round" d="m21 7.5-9-5.25L3 7.5m18 0-9 5.25m9-5.25v9l-9 5.25M3 7.5l9 5.25M3 7.5v9l9 5.25m0-9v9" />
      </svg>`
    case 'health': return `
      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" class="w-6 h-6">
        <path stroke-linecap="round" stroke-linejoin="round" d="M9 12.75 11.25 15 15 9.75M21 12c0 1.268-.63 2.39-1.593 3.068a3.745 3.745 0 0 1-1.043 3.296 3.745 3.745 0 0 1-3.296 1.043A3.745 3.745 0 0 1 12 21c-1.268 0-2.39-.63-3.068-1.593a3.746 3.746 0 0 1-3.296-1.043 3.745 3.745 0 0 1-1.043-3.296A3.745 3.745 0 0 1 3 12c0-1.268.63-2.39 1.593-3.068a3.745 3.745 0 0 1 1.043-3.296 3.746 3.746 0 0 1 3.296-1.043A3.746 3.746 0 0 1 12 3c1.268 0 2.39.63 3.068 1.593a3.746 3.746 0 0 1 3.296 1.043 3.746 3.746 0 0 1 1.043 3.296A3.745 3.745 0 0 1 21 12Z" />
      </svg>`
    case 'budget': return `
      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" class="w-6 h-6">
        <path stroke-linecap="round" stroke-linejoin="round" d="M12 6v12m-3-2.818.879.659c1.171.879 3.07.879 4.242 0 1.172-.879 1.172-2.303 0-3.182C13.536 12.219 12.768 12 12 12c-.725 0-1.45-.22-2.003-.659-1.106-.879-1.106-2.303 0-3.182s2.9-.879 4.006 0l.415.33M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
      </svg>`
    case 'mortality': return `
      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" class="w-6 h-6">
        <path stroke-linecap="round" stroke-linejoin="round" d="M12 9v3.75m9-.75a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9 3.75h.008v.008H12v-.008Z" />
      </svg>`
    case 'anomaly': return `
      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" class="w-6 h-6">
        <path stroke-linecap="round" stroke-linejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126ZM12 15.75h.007v.008H12v-.008Z" />
      </svg>`
    default: return `
      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" class="w-6 h-6">
        <path stroke-linecap="round" stroke-linejoin="round" d="M14.857 17.082a23.848 23.848 0 0 0 5.454-1.31A8.967 8.967 0 0 1 18 9.75V9A6 6 0 0 0 6 9v.75a8.967 8.967 0 0 1-2.312 6.022c1.733.64 3.56 1.085 5.455 1.31m5.714 0a24.255 24.255 0 0 1-5.714 0m5.714 0a3 3 0 1 1-5.714 0" />
      </svg>`
  }
}
</script>

<template>
  <div class="min-h-screen bg-gray-50 p-4 md:p-8">
    <div class="max-w-7xl mx-auto space-y-8">
      <!-- Header -->
      <div class="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 class="text-3xl font-extrabold text-gray-900 tracking-tight">Gestion des Alertes</h1>
          <p class="text-gray-500 font-medium">Surveillance critique et résolution des anomalies</p>
        </div>
        <div class="flex gap-3">
          <button v-if="authStore.user?.role === 'admin'" @click="openThresholdConfig" class="px-4 py-2 bg-white border border-gray-200 rounded-xl font-bold text-sm hover:bg-gray-50 shadow-sm transition-all flex items-center gap-2">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" class="w-4 h-4">
              <path stroke-linecap="round" stroke-linejoin="round" d="M10.343 3.94c.09-.542.56-.94 1.11-.94h1.093c.55 0 1.02.398 1.11.94l.149.894c.07.424.384.764.78.93.398.164.855.142 1.205-.108l.737-.527a1.125 1.125 0 0 1 1.45.12l.773.774a1.125 1.125 0 0 1 .12 1.45l-.527.737c-.25.35-.272.806-.107 1.204.165.397.505.71.93.78l.893.15c.543.09.94.56.94 1.109v1.094c0 .55-.397 1.02-.94 1.11l-.893.149c-.425.07-.765.383-.93.78-.165.398-.143.854.107 1.204l.527.738a1.125 1.125 0 0 1-.12 1.45l-.774.773a1.125 1.125 0 0 1-1.449.12l-.738-.527c-.35-.25-.806-.272-1.203-.107-.397.165-.71.505-.781.929l-.149.894c-.09.542-.56.94-1.11.94h-1.094c-.55 0-1.019-.398-1.11-.94l-.148-.894c-.071-.424-.384-.764-.781-.93-.398-.164-.854-.142-1.204.108l-.738.527a1.125 1.125 0 0 1-1.448-.12l-.774-.774a1.125 1.125 0 0 1-.12-1.45l.527-.737c.25-.35.273-.806.108-1.204-.165-.397-.505-.71-.93-.78l-.894-.15c-.542-.09-.94-.56-.94-1.109v-1.094c0-.55.398-1.02.94-1.11l.894-.149c.424-.07.765-.383.93-.78.165-.398.143-.854-.108-1.204l-.526-.738a1.125 1.125 0 0 1 .12-1.45l.774-.773a1.125 1.125 0 0 1 1.448-.12l.738.527c.35.25.807.272 1.204.107.397-.165.71-.505.78-.929l.15-.894Z" />
              <path stroke-linecap="round" stroke-linejoin="round" d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
            </svg>
            Configurer Seuils
          </button>
          <button @click="alertStore.fetchAlerts()" class="p-2 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 transition-all">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" class="w-5 h-5">
              <path stroke-linecap="round" stroke-linejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0 3.181 3.183a8.25 8.25 0 0 0 13.803-3.7M4.031 9.865a8.25 8.25 0 0 1 13.803-3.7l3.181 3.182m0-4.991v4.99" />
            </svg>
          </button>
        </div>
      </div>

      <!-- Stats Quick View -->
      <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div class="bg-white p-4 rounded-2xl shadow-sm border border-gray-100">
          <p class="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Actives</p>
          <p class="text-2xl font-black text-red-600">{{ alertStore.stats.active }}</p>
        </div>
        <div class="bg-white p-4 rounded-2xl shadow-sm border border-gray-100">
          <p class="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Critiques</p>
          <p class="text-2xl font-black text-red-800 animate-pulse">{{ alertStore.stats.critical }}</p>
        </div>
        <div class="bg-white p-4 rounded-2xl shadow-sm border border-gray-100">
          <p class="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Résolues (Total)</p>
          <p class="text-2xl font-black text-green-600">{{ alertStore.stats.resolved }}</p>
        </div>
        <div class="bg-white p-4 rounded-2xl shadow-sm border border-gray-100">
          <p class="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">En Stock</p>
          <p class="text-2xl font-black text-blue-600">{{ alertStore.stats.byType.stock }}</p>
        </div>
      </div>

      <!-- Filters Bar -->
      <div class="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 grid grid-cols-2 md:grid-cols-5 gap-4">
        <div>
          <label class="text-[10px] font-bold text-gray-400 uppercase block mb-1">Type</label>
          <select v-model="alertStore.filters.type" class="w-full text-sm border-gray-200 rounded-lg focus:ring-blue-500">
            <option value="all">Tous les types</option>
            <option value="stock">Stock</option>
            <option value="health">Santé</option>
            <option value="budget">Budget</option>
            <option value="mortality">Mortalité</option>
            <option value="anomaly">Anomalie</option>
          </select>
        </div>
        <div>
          <label class="text-[10px] font-bold text-gray-400 uppercase block mb-1">Urgence</label>
          <select v-model="alertStore.filters.urgency" class="w-full text-sm border-gray-200 rounded-lg focus:ring-blue-500">
            <option value="all">Toutes urgences</option>
            <option value="critical">Critique</option>
            <option value="high">Haute</option>
            <option value="medium">Moyenne</option>
            <option value="low">Basse</option>
          </select>
        </div>
        <div>
          <label class="text-[10px] font-bold text-gray-400 uppercase block mb-1">Campagne</label>
          <select v-model="alertStore.filters.campaignId" class="w-full text-sm border-gray-200 rounded-lg focus:ring-blue-500">
            <option value="all">Toutes campagnes</option>
            <option v-for="c in campaignStore.campaigns" :key="c._id" :value="c._id">{{ c.name }}</option>
          </select>
        </div>
        <div>
          <label class="text-[10px] font-bold text-gray-400 uppercase block mb-1">Département</label>
          <select v-model="alertStore.filters.department" class="w-full text-sm border-gray-200 rounded-lg focus:ring-blue-500">
            <option value="all">Tous dépts</option>
            <option v-for="d in departmentStore.departments" :key="d._id" :value="d._id">{{ d.name }}</option>
          </select>
        </div>
        <div>
          <label class="text-[10px] font-bold text-gray-400 uppercase block mb-1">Statut</label>
          <select v-model="alertStore.filters.status" class="w-full text-sm border-gray-200 rounded-lg focus:ring-blue-500">
            <option value="all">Tous statuts</option>
            <option value="new">Nouvelle</option>
            <option value="in_progress">En cours</option>
            <option value="resolved">Résolue</option>
          </select>
        </div>
      </div>

      <!-- Tabs -->
      <div class="flex gap-4 border-b border-gray-200">
        <button @click="activeTab = 'active'" :class="['pb-4 px-4 text-sm font-bold transition-all', activeTab === 'active' ? 'border-b-2 border-blue-600 text-blue-600' : 'text-gray-400 hover:text-gray-600']">
          Alertes Actives ({{ alertStore.stats.active }})
        </button>
        <button @click="activeTab = 'resolved'" :class="['pb-4 px-4 text-sm font-bold transition-all', activeTab === 'resolved' ? 'border-b-2 border-blue-600 text-blue-600' : 'text-gray-400 hover:text-gray-600']">
          Historique Résolues ({{ alertStore.stats.resolved }})
        </button>
      </div>

      <!-- Alerts List -->
      <div v-if="alertStore.loading" class="py-20 text-center">
        <div class="inline-block animate-spin rounded-full h-10 w-10 border-b-4 border-blue-500"></div>
        <p class="mt-3 text-gray-600 font-medium">Chargement des alertes...</p>
      </div>

      <div v-else class="space-y-4">
        <div v-for="alert in filteredAlerts" :key="alert._id" class="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 flex flex-col md:flex-row md:items-center justify-between gap-6 transition-all hover:shadow-md">
          <div class="flex items-start gap-4">
            <div class="text-3xl p-3 bg-gray-50 rounded-2xl shadow-inner flex items-center justify-center text-gray-600" v-html="typeIcon(alert.type)"></div>
            <div>
              <div class="flex flex-wrap items-center gap-2 mb-2">
                <span :class="['px-3 py-1 rounded-full text-[10px] font-black uppercase border', urgencyClass(alert.urgency)]">
                  {{ alert.urgency }}
                </span>
                <span class="px-3 py-1 bg-gray-100 text-gray-600 rounded-full text-[10px] font-bold uppercase">
                  {{ alert.type }}
                </span>
                <span v-if="alert.department" class="px-3 py-1 bg-blue-50 text-blue-600 rounded-full text-[10px] font-bold">
                  📍 {{ alert.department.name }}
                </span>
              </div>
              <h3 class="text-lg font-bold text-gray-800 mb-1">{{ alert.message }}</h3>
              <p class="text-xs text-gray-400 font-medium">
                {{ new Date(alert.createdAt).toLocaleString('fr-FR') }}
                <span v-if="alert.assignedTo" class="ml-2 text-blue-500">👤 Assigné à: {{ alert.assignedTo.name }}</span>
              </p>
            </div>
          </div>

          <div class="flex flex-wrap gap-2 md:flex-nowrap">
            <button v-if="alert.status !== 'resolved'" @click="handleAssign(alert)" class="px-4 py-2 bg-white border border-gray-200 text-gray-700 rounded-xl text-xs font-bold hover:bg-gray-50 transition-all">
              Assigner
            </button>
            <button v-if="alert.status !== 'resolved'" @click="handleResolve(alert._id)" class="px-4 py-2 bg-green-600 text-white rounded-xl text-xs font-bold hover:bg-green-700 shadow-lg shadow-green-100 transition-all">
              Marquer Résolu
            </button>
            <div v-if="alert.status === 'resolved'" class="text-right flex flex-col items-end">
              <p class="text-xs font-bold text-green-600 flex items-center gap-1">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" class="w-4 h-4">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M9 12.75 11.25 15 15 9.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
                </svg>
                Résolue par {{ alert.resolvedBy?.name || 'Système' }}
              </p>
              <p class="text-[10px] text-gray-400">{{ new Date(alert.resolvedAt).toLocaleString() }}</p>
            </div>
          </div>
        </div>

        <div v-if="filteredAlerts.length === 0" class="py-20 text-center bg-white rounded-3xl border-2 border-dashed border-gray-200">
          <div class="flex justify-center mb-4 text-green-500">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" class="w-16 h-16">
              <path stroke-linecap="round" stroke-linejoin="round" d="M9 12.75 11.25 15 15 9.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
            </svg>
          </div>
          <h3 class="text-xl font-bold text-gray-800">Aucune alerte à afficher</h3>
          <p class="text-gray-400">Tout semble fonctionner parfaitement dans votre ferme !</p>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.tracking-tight { letter-spacing: -0.025em; }
</style>
