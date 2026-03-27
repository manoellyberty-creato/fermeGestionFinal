<script setup>
import { onMounted, ref, watch, computed } from 'vue'
import { useCampaignStore } from '@/stores/campaign.store.js'
import { useRoute, useRouter } from 'vue-router'
import { notifySuccess, notifyError, confirmDelete } from '@/utils/notifications'
import Swal from 'sweetalert2'

const store = useCampaignStore()
const route = useRoute()
const router = useRouter()

const loading = ref(true)
const viewMode = ref('grid') // 'grid' or 'list'

// Filtres
const filters = ref({
  department: route.query.department || '',
  category: '',
  species: '',
  status: '',
  search: '',
  startDate: '',
  endDate: ''
})

// Options de filtrage
const statusOptions = [
  { value: 'preparation', label: 'En préparation', color: 'bg-slate-100 text-slate-600' },
  { value: 'active', label: 'En cours', color: 'bg-blue-100 text-blue-600' },
  { value: 'completed', label: 'Clôturée', color: 'bg-emerald-100 text-emerald-600' }
]

const loadData = async () => {
  loading.value = true
  try {
    await store.fetchCampaigns(filters.value)
  } catch (err) {
    notifyError("Erreur lors du chargement des données")
  } finally {
    loading.value = false
  }
}

onMounted(async () => {
  await Promise.all([
    store.fetchDepartments(),
    store.fetchCategories()
  ])
  await loadData()
})

// Watch query params for sidebar navigation
watch(() => route.query.department, (newVal) => {
  filters.value.department = newVal || ''
  loadData()
})

// Watch local filters
watch(filters, () => {
  loadData()
}, { deep: true })

const getProgress = (camp) => {
  if (!camp.startDate || !camp.expectedEndDate) return 0
  const start = new Date(camp.startDate).getTime()
  const end = new Date(camp.expectedEndDate).getTime()
  const now = Date.now()
  if (now < start) return 0
  if (now > end) return 100
  return Math.round(((now - start) / (end - start)) * 100)
}

const getBudgetUsage = (camp) => {
  if (!camp.budget) return 0
  return Math.round(((camp.totalCost || 0) / camp.budget) * 100)
}

const formatCurrency = (val) => {
  return new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'XOF', minimumFractionDigits: 0 }).format(val)
}

const handleCloseCampaign = async (id) => {
  const result = await Swal.fire({
    title: 'Clôturer la campagne ?',
    text: "Cette action marquera la campagne comme terminée.",
    icon: 'warning',
    showCancelButton: true,
    confirmButtonText: 'Oui, clôturer',
    cancelButtonText: 'Annuler',
    confirmButtonColor: '#10b981'
  })

  if (result.isConfirmed) {
    const res = await store.closeCampaign(id)
    if (res.success) {
      notifySuccess("Campagne clôturée avec succès")
    } else {
      notifyError(res.error)
    }
  }
}

const getStatusLabel = (status) => {
  return statusOptions.find(o => o.value === status) || { label: status, color: 'bg-gray-100 text-gray-600' }
}
</script>

<template>
  <div class="min-h-screen bg-gray-50 p-4 md:p-8 space-y-8">
    <!-- Header -->
    <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
      <div>
        <h1 class="text-3xl font-extrabold text-gray-900 tracking-tight">Gestion des Départements</h1>
        <p class="text-gray-500 font-medium">Suivi des campagnes par secteur d'activité</p>
      </div>
      <div class="flex gap-3">
        <button @click="router.push('/campaigns/create')" class="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-xl font-bold text-sm shadow-lg shadow-green-100 transition-all flex items-center gap-2">
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"></path>
          </svg>
          Nouvelle Campagne
        </button>
        <div class="bg-white border border-gray-200 rounded-xl p-1 flex shadow-sm">
          <button @click="viewMode = 'grid'" :class="['p-1.5 rounded-lg transition-all', viewMode === 'grid' ? 'bg-gray-100 text-blue-600' : 'text-gray-400']">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" /></svg>
          </button>
          <button @click="viewMode = 'list'" :class="['p-1.5 rounded-lg transition-all', viewMode === 'list' ? 'bg-gray-100 text-blue-600' : 'text-gray-400']">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16" /></svg>
          </button>
        </div>
      </div>
    </div>

    <!-- Filters -->
    <div class="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 space-y-4">
      <div class="grid grid-cols-1 md:grid-cols-5 gap-4">
        <div class="space-y-1">
          <label class="text-[10px] font-black text-gray-400 uppercase tracking-widest">Rechercher</label>
          <input v-model="filters.search" type="text" placeholder="Nom campagne..." class="w-full text-sm border-gray-200 rounded-xl focus:ring-green-500">
        </div>
        <div class="space-y-1">
          <label class="text-[10px] font-black text-gray-400 uppercase tracking-widest">Département</label>
          <select v-model="filters.department" class="w-full text-sm border-gray-200 rounded-xl focus:ring-green-500">
            <option value="">Tous</option>
            <option v-for="d in store.departments" :key="d._id" :value="d._id">{{ d.name }}</option>
          </select>
        </div>
        <div class="space-y-1">
          <label class="text-[10px] font-black text-gray-400 uppercase tracking-widest">Espèce</label>
          <input v-model="filters.species" type="text" placeholder="Ex: Poulet, Boeuf..." class="w-full text-sm border-gray-200 rounded-xl focus:ring-green-500">
        </div>
        <div class="space-y-1">
          <label class="text-[10px] font-black text-gray-400 uppercase tracking-widest">Statut</label>
          <select v-model="filters.status" class="w-full text-sm border-gray-200 rounded-xl focus:ring-green-500">
            <option value="">Tous</option>
            <option v-for="s in statusOptions" :key="s.value" :value="s.value">{{ s.label }}</option>
          </select>
        </div>
        <div class="space-y-1">
          <label class="text-[10px] font-black text-gray-400 uppercase tracking-widest">Période</label>
          <div class="flex gap-2">
            <input v-model="filters.startDate" type="date" class="w-1/2 text-[10px] border-gray-200 rounded-xl focus:ring-green-500">
            <input v-model="filters.endDate" type="date" class="w-1/2 text-[10px] border-gray-200 rounded-xl focus:ring-green-500">
          </div>
        </div>
      </div>
    </div>

    <!-- Content -->
    <div v-if="loading" class="py-20 text-center">
      <div class="inline-block animate-spin rounded-full h-10 w-10 border-b-4 border-green-500"></div>
      <p class="mt-3 text-gray-600 font-medium">Analyse des campagnes...</p>
    </div>

    <div v-else>
      <!-- Grid Mode -->
      <div v-if="viewMode === 'grid'" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <div v-for="camp in store.campaigns" :key="camp._id" class="bg-white rounded-3xl border border-gray-100 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 overflow-hidden group">
          <div class="p-6 space-y-6">
            <!-- Header Card -->
            <div class="flex justify-between items-start">
              <div>
                <span :class="['px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-tighter border', getStatusLabel(camp.status).color]">
                  {{ getStatusLabel(camp.status).label }}
                </span>
                <h3 class="text-xl font-black text-gray-800 mt-2 line-clamp-1">{{ camp.name }}</h3>
                <p class="text-xs text-gray-400 font-bold uppercase tracking-widest">{{ camp.department?.name || 'Secteur inconnu' }}</p>
              </div>
              <div class="p-3 bg-gray-50 rounded-2xl group-hover:bg-green-50 transition-colors">
                <svg v-if="camp.department?.name === 'Volaille'" class="w-8 h-8 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"></path>
                </svg>
                <svg v-else-if="camp.department?.name === 'Bétail'" class="w-8 h-8 text-amber-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"></path>
                </svg>
                <svg v-else class="w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"></path>
                </svg>
              </div>
            </div>

            <!-- Quick Indicators -->
            <div class="grid grid-cols-3 gap-2">
              <div class="bg-gray-50 p-3 rounded-2xl text-center">
                <p class="text-[10px] font-black text-gray-400 uppercase mb-1">Progression</p>
                <p class="text-sm font-black text-blue-600">{{ getProgress(camp) }}%</p>
              </div>
              <div class="bg-gray-50 p-3 rounded-2xl text-center">
                <p class="text-[10px] font-black text-gray-400 uppercase mb-1">Mortalité</p>
                <p :class="['text-sm font-black', camp.mortalityRate > 5 ? 'text-red-600' : 'text-green-600']">{{ camp.mortalityRate?.toFixed(1) || 0 }}%</p>
              </div>
              <div class="bg-gray-50 p-3 rounded-2xl text-center">
                <p class="text-[10px] font-black text-gray-400 uppercase mb-1">Budget</p>
                <p :class="['text-sm font-black', getBudgetUsage(camp) > 90 ? 'text-orange-600' : 'text-gray-700']">{{ getBudgetUsage(camp) }}%</p>
              </div>
            </div>

            <!-- Progress Bar -->
            <div class="space-y-2">
              <div class="flex justify-between text-[10px] font-bold uppercase text-gray-400">
                <span>Évolution temporelle</span>
                <span>{{ getProgress(camp) }}%</span>
              </div>
              <div class="w-full bg-gray-100 rounded-full h-2 overflow-hidden">
                <div class="bg-green-500 h-2 rounded-full transition-all duration-1000" :style="{ width: `${getProgress(camp)}%` }"></div>
              </div>
            </div>

            <!-- Footer Card -->
            <div class="flex items-center justify-between pt-4 border-t border-gray-50">
              <div class="text-[10px] font-bold text-gray-400">
                FIN : {{ new Date(camp.expectedEndDate).toLocaleDateString() }}
              </div>
              <div class="flex gap-2">
                <button @click="router.push(`/campaigns/${camp._id}`)" class="p-2 text-blue-600 hover:bg-blue-50 rounded-xl transition-colors">
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path>
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"></path>
                  </svg>
                </button>
                <button v-if="camp.status === 'active'" @click="handleCloseCampaign(camp._id)" class="px-3 py-1.5 bg-gray-800 text-white text-[10px] font-black rounded-xl hover:bg-black transition-all">
                  CLÔTURER
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- List Mode -->
      <div v-else class="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
        <table class="w-full text-left">
          <thead>
            <tr class="bg-gray-50/50 text-[10px] font-black text-gray-400 uppercase tracking-widest">
              <th class="px-6 py-4">Campagne</th>
              <th class="px-6 py-4">Secteur</th>
              <th class="px-6 py-4">Progression</th>
              <th class="px-6 py-4">Mortalité</th>
              <th class="px-6 py-4">Budget</th>
              <th class="px-6 py-4">Statut</th>
              <th class="px-6 py-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-gray-50">
            <tr v-for="camp in store.campaigns" :key="camp._id" class="hover:bg-gray-50/50 transition-colors">
              <td class="px-6 py-4 font-black text-gray-800">{{ camp.name }}</td>
              <td class="px-6 py-4 text-xs font-bold text-gray-500 uppercase">{{ camp.department?.name }}</td>
              <td class="px-6 py-4">
                <div class="flex items-center gap-3">
                  <div class="w-24 bg-gray-100 rounded-full h-1.5">
                    <div class="bg-green-500 h-1.5 rounded-full" :style="{ width: `${getProgress(camp)}%` }"></div>
                  </div>
                  <span class="text-xs font-black text-gray-700">{{ getProgress(camp) }}%</span>
                </div>
              </td>
              <td class="px-6 py-4">
                <span :class="['text-xs font-black', camp.mortalityRate > 5 ? 'text-red-600' : 'text-green-600']">
                  {{ camp.mortalityRate?.toFixed(1) || 0 }}%
                </span>
              </td>
              <td class="px-6 py-4">
                <span class="text-xs font-black text-gray-700">{{ formatCurrency(camp.totalCost) }}</span>
                <span class="text-[10px] text-gray-400 block">sur {{ formatCurrency(camp.budget) }}</span>
              </td>
              <td class="px-6 py-4">
                <span :class="['px-2 py-1 rounded-full text-[10px] font-black uppercase', getStatusLabel(camp.status).color]">
                  {{ getStatusLabel(camp.status).label }}
                </span>
              </td>
              <td class="px-6 py-4 text-right space-x-2">
                <button @click="router.push(`/campaigns/${camp._id}`)" class="text-blue-600 font-bold text-xs hover:underline">Détails</button>
                <button v-if="camp.status === 'active'" @click="handleCloseCampaign(camp._id)" class="text-emerald-600 font-bold text-xs hover:underline">Clôturer</button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div v-if="store.campaigns.length === 0" class="py-20 text-center bg-white rounded-3xl border-2 border-dashed border-gray-200">
        <p class="text-4xl mb-4">
          <svg class="w-12 h-12 mx-auto text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M9 12l2 2 4-4m7.5-2.25a9 9 0 11-18 0 9 9 0 0118 0z"></path>
          </svg>
        </p>
        <h3 class="text-xl font-bold text-gray-800">Aucune campagne trouvée</h3>
        <p class="text-gray-400">Modifiez vos filtres ou créez une nouvelle campagne.</p>
      </div>
    </div>
  </div>
</template>

<style scoped>
.tracking-tight { letter-spacing: -0.025em; }
</style>
