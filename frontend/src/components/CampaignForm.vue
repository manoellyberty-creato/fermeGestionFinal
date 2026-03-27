<script setup>
import { reactive, ref, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useCampaignStore } from '@/stores/campaign.store.js'
import { userService } from '@/services/user.service'
import { notifyError, notifySuccess } from '@/utils/notifications'

const router = useRouter()
const store = useCampaignStore()

const currentStep = ref(1)
const totalSteps = 6

const form = reactive({
  name: '',
  categoryId: '',
  department: '',
  startDate: '',
  expectedEndDate: '',
  goal: 'production',
  budget: '',
  notes: '',
  speciesCategories: [
    { name: '', animalCount: '' }
  ],
  goalMetrics: {
    targetWeight: '',
    targetAge: '',
    targetPrice: '',
    targetVolume: '',
    qualityStandards: ''
  },
  assignedAgents: [] // Format: { userId, role }
})

const users = ref([])
const loadingData = ref(true)
const isSubmitting = ref(false)
const errors = reactive({})

// --- Données pour les sélecteurs ---
const goals = [
  { id: 'production', label: 'Production' },
  { id: 'vente', label: 'Vente' }
]

const roles = [
  { id: 'agent', label: 'Agent Terrain' },
  { id: 'veterinaire', label: 'Vétérinaire' },
  { id: 'comptable', label: 'Comptable' }
]

// --- Computed ---
const currentCategory = computed(() => {
  return store.categories.find(c => c._id === form.categoryId)
})

const availableUsers = computed(() => {
  return users.value.filter(u => u.isActive)
})

const getUsersByRole = (role) => {
  return availableUsers.value.filter(u => u.role === role)
}

// --- Méthodes ---
const nextStep = () => {
  if (validateStep(currentStep.value)) {
    currentStep.value++
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }
}

const prevStep = () => {
  if (currentStep.value > 1) {
    currentStep.value--
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }
}

const validateStep = (step) => {
  Object.keys(errors).forEach(key => delete errors[key])

  if (step === 1) {
    if (!form.department) errors.department = 'Le département est requis.'
    if (!form.categoryId) errors.categoryId = 'L\'espèce est requise.'
  } else if (step === 2) {
    if (!form.name.trim()) errors.name = 'Le nom est requis.'
    if (!form.startDate) errors.startDate = 'La date de début est requise.'
    if (!form.expectedEndDate) errors.expectedEndDate = 'La date de fin prévue est requise.'
    if (form.startDate && form.expectedEndDate && new Date(form.startDate) >= new Date(form.expectedEndDate)) {
      errors.expectedEndDate = 'La date de fin doit être après le début.'
    }
  } else if (step === 3) {
    form.speciesCategories.forEach((cat, idx) => {
      if (!cat.name.trim()) errors[`species.${idx}.name`] = 'Nom requis.'
      if (!cat.animalCount || cat.animalCount <= 0) errors[`species.${idx}.count`] = 'Nombre requis.'
    })
  } else if (step === 4) {
    if (!form.budget || Number(form.budget) <= 0) errors.budget = 'Le budget est requis.'
  }

  return Object.keys(errors).length === 0
}

const toggleAssignment = (userId, role) => {
  const index = form.assignedAgents.findIndex(a => a.userId === userId)
  if (index === -1) {
    form.assignedAgents.push({ userId, role })
  } else {
    form.assignedAgents.splice(index, 1)
  }
}

const isAssigned = (userId) => {
  return form.assignedAgents.some(a => a.userId === userId)
}

const addSpecies = () => {
  form.speciesCategories.push({ name: '', animalCount: '' })
}

const removeSpecies = (index) => {
  if (form.speciesCategories.length > 1) {
    form.speciesCategories.splice(index, 1)
  }
}

const handleSubmit = async (status = 'active') => {
  if (isSubmitting.value) return
  isSubmitting.value = true

  try {
    const payload = {
      ...form,
      status,
      budget: Number(form.budget),
      speciesCategories: form.speciesCategories.map(sc => ({
        name: sc.name.trim(),
        animalCount: Number(sc.animalCount)
      })),
      goalMetrics: {
        targetWeight: form.goalMetrics.targetWeight ? Number(form.goalMetrics.targetWeight) : undefined,
        targetAge: form.goalMetrics.targetAge ? Number(form.goalMetrics.targetAge) : undefined,
        targetPrice: form.goalMetrics.targetPrice ? Number(form.goalMetrics.targetPrice) : undefined,
        targetVolume: form.goalMetrics.targetVolume ? Number(form.goalMetrics.targetVolume) : undefined,
        qualityStandards: form.goalMetrics.qualityStandards
      }
    }

    const result = await store.createCampaign(payload)
    if (result.success) {
      notifySuccess(status === 'active' ? "Campagne lancée avec succès" : "Brouillon enregistré")
      router.push({ name: 'Campaigns' })
    } else {
      notifyError(result.error)
    }
  } catch (err) {
    notifyError("Erreur lors de la création")
  } finally {
    isSubmitting.value = false
  }
}

onMounted(async () => {
  try {
    await Promise.all([
      store.fetchCategories(),
      store.fetchDepartments(),
      userService.getAll().then(res => users.value = res)
    ])
  } catch (err) {
    notifyError("Erreur chargement des données")
  } finally {
    loadingData.value = false
  }
})
</script>

<template>
  <div class="max-w-4xl mx-auto p-4 md:p-8">
    <!-- Barre de Progression -->
    <div class="mb-12">
      <div class="flex items-center justify-between mb-4">
        <h1 class="text-3xl font-black text-slate-900 tracking-tight">Créer une campagne</h1>
        <span class="px-4 py-1.5 bg-slate-100 text-slate-600 rounded-full text-xs font-black uppercase tracking-widest">
          Étape {{ currentStep }} / {{ totalSteps }}
        </span>
      </div>
      <div class="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
        <div class="h-full bg-blue-600 transition-all duration-500" :style="{ width: `${(currentStep / totalSteps) * 100}%` }"></div>
      </div>
    </div>

    <div class="bg-white rounded-3xl border border-slate-200 shadow-xl shadow-slate-200/50 overflow-hidden">
      <!-- ÉTAPE 1: DÉPARTEMENT & ESPÈCE -->
      <div v-if="currentStep === 1" class="p-8 space-y-8 animate-in fade-in duration-500">
        <div class="space-y-2">
          <h2 class="text-xl font-black text-slate-900 uppercase tracking-tight">Où se déroule la campagne ?</h2>
          <p class="text-slate-500 font-medium">Sélectionnez le département et le type d'élevage principal.</p>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div class="space-y-4">
            <label class="block text-[10px] font-black text-slate-400 uppercase tracking-widest">Département</label>
            <div class="grid grid-cols-1 gap-3">
              <button v-for="dept in store.departments" :key="dept._id" @click="form.department = dept._id"
                :class="['p-4 rounded-2xl border-2 text-left transition-all', 
                form.department === dept._id ? 'border-blue-600 bg-blue-50 text-blue-700' : 'border-slate-100 hover:border-slate-200 bg-white text-slate-600']">
                <span class="block text-sm font-black">{{ dept.name }}</span>
                <span class="text-[10px] opacity-60">{{ dept.description }}</span>
              </button>
            </div>
            <p v-if="errors.department" class="text-rose-600 text-[10px] font-black uppercase">{{ errors.department }}</p>
          </div>

          <div class="space-y-4">
            <label class="block text-[10px] font-black text-slate-400 uppercase tracking-widest">Espèce / Catégorie</label>
            <div class="grid grid-cols-1 gap-3">
              <button v-for="cat in store.categories" :key="cat._id" @click="form.categoryId = cat._id"
                :class="['p-4 rounded-2xl border-2 text-left transition-all', 
                form.categoryId === cat._id ? 'border-blue-600 bg-blue-50 text-blue-700' : 'border-slate-100 hover:border-slate-200 bg-white text-slate-600']">
                <span class="block text-sm font-black">{{ cat.name }}</span>
              </button>
            </div>
            <p v-if="errors.categoryId" class="text-rose-600 text-[10px] font-black uppercase">{{ errors.categoryId }}</p>
          </div>
        </div>
      </div>

      <!-- ÉTAPE 2: INFOS GÉNÉRALES -->
      <div v-if="currentStep === 2" class="p-8 space-y-8 animate-in fade-in duration-500">
        <div class="space-y-2">
          <h2 class="text-xl font-black text-slate-900 uppercase tracking-tight">Détails de la campagne</h2>
          <p class="text-slate-500 font-medium">Donnez un nom et définissez le calendrier de votre production.</p>
        </div>

        <div class="space-y-6">
          <div class="space-y-2">
            <label class="text-[10px] font-black text-slate-400 uppercase tracking-widest">Nom de la campagne</label>
            <input v-model="form.name" type="text" placeholder="Ex: Campagne Poulet Chair - Mars 2026"
              class="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-blue-600 outline-none font-bold">
            <p v-if="errors.name" class="text-rose-600 text-[10px] font-black uppercase">{{ errors.name }}</p>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div class="space-y-2">
              <label class="text-[10px] font-black text-slate-400 uppercase tracking-widest">Date de début</label>
              <input v-model="form.startDate" type="date"
                class="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-blue-600 outline-none font-bold">
              <p v-if="errors.startDate" class="text-rose-600 text-[10px] font-black uppercase">{{ errors.startDate }}</p>
            </div>
            <div class="space-y-2">
              <label class="text-[10px] font-black text-slate-400 uppercase tracking-widest">Fin prévue</label>
              <input v-model="form.expectedEndDate" type="date"
                class="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-blue-600 outline-none font-bold">
              <p v-if="errors.expectedEndDate" class="text-rose-600 text-[10px] font-black uppercase">{{ errors.expectedEndDate }}</p>
            </div>
          </div>

          <div class="space-y-4">
            <label class="text-[10px] font-black text-slate-400 uppercase tracking-widest">Objectif Principal</label>
            <div class="grid grid-cols-2 gap-4">
              <button v-for="goal in goals" :key="goal.id" @click="form.goal = goal.id"
                :class="['p-4 rounded-2xl border-2 text-center transition-all font-black uppercase text-xs', 
                form.goal === goal.id ? 'border-blue-600 bg-blue-50 text-blue-700' : 'border-slate-100 bg-white text-slate-400']">
                {{ goal.label }}
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- ÉTAPE 3: MÉTRIQUES CIBLES -->
      <div v-if="currentStep === 3" class="p-8 space-y-8 animate-in fade-in duration-500">
        <div class="space-y-2">
          <h2 class="text-xl font-black text-slate-900 uppercase tracking-tight">Métriques & Espèces</h2>
          <p class="text-slate-500 font-medium">Précisez les cibles de performance pour cette campagne.</p>
        </div>

        <!-- Espèces & Quantités -->
        <div class="space-y-4">
          <div class="flex items-center justify-between">
            <label class="text-[10px] font-black text-slate-400 uppercase tracking-widest">Lots d'animaux</label>
            <button @click="addSpecies" class="text-[10px] font-black text-blue-600 hover:underline uppercase">Ajouter un lot</button>
          </div>
          <div v-for="(cat, idx) in form.speciesCategories" :key="idx" class="p-6 bg-slate-50 rounded-3xl border border-slate-100 space-y-4">
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div class="space-y-2">
                <label class="text-[10px] font-black text-slate-400 uppercase tracking-widest">Nom de l'espèce</label>
                <input v-model="cat.name" type="text" placeholder="Ex: Poulets rouges"
                  class="w-full p-3 bg-white border border-slate-200 rounded-xl outline-none font-bold text-sm">
                <p v-if="errors[`species.${idx}.name`]" class="text-rose-600 text-[10px] font-black uppercase">{{ errors[`species.${idx}.name`] }}</p>
              </div>
              <div class="space-y-2">
                <label class="text-[10px] font-black text-slate-400 uppercase tracking-widest">Quantité</label>
                <div class="flex gap-2">
                  <input v-model.number="cat.animalCount" type="number" placeholder="100"
                    class="w-full p-3 bg-white border border-slate-200 rounded-xl outline-none font-bold text-sm">
                  <button v-if="form.speciesCategories.length > 1" @click="removeSpecies(idx)" class="p-3 text-rose-500 hover:bg-rose-50 rounded-xl transition-colors">✕</button>
                </div>
                <p v-if="errors[`species.${idx}.count`]" class="text-rose-600 text-[10px] font-black uppercase">{{ errors[`species.${idx}.count`] }}</p>
              </div>
            </div>
          </div>
        </div>

        <hr class="border-slate-100">

        <!-- Objectifs Chiffrés -->
        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div class="space-y-2">
            <label class="text-[10px] font-black text-slate-400 uppercase tracking-widest">Poids cible (kg)</label>
            <input v-model.number="form.goalMetrics.targetWeight" type="number" step="0.1"
              class="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none font-bold">
          </div>
          <div v-if="form.goal === 'production'" class="space-y-2">
            <label class="text-[10px] font-black text-slate-400 uppercase tracking-widest">Volume cible (unités)</label>
            <input v-model.number="form.goalMetrics.targetVolume" type="number"
              class="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none font-bold">
          </div>
          <div v-if="form.goal === 'vente'" class="space-y-2">
            <label class="text-[10px] font-black text-slate-400 uppercase tracking-widest">Prix cible par unité (XOF)</label>
            <input v-model.number="form.goalMetrics.targetPrice" type="number"
              class="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none font-bold">
          </div>
          <div class="space-y-2">
            <label class="text-[10px] font-black text-slate-400 uppercase tracking-widest">Âge cible (jours)</label>
            <input v-model.number="form.goalMetrics.targetAge" type="number"
              class="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none font-bold">
          </div>
        </div>
      </div>

      <!-- ÉTAPE 4: BUDGET & NOTES -->
      <div v-if="currentStep === 4" class="p-8 space-y-8 animate-in fade-in duration-500">
        <div class="space-y-2">
          <h2 class="text-xl font-black text-slate-900 uppercase tracking-tight">Finances & Logistique</h2>
          <p class="text-slate-500 font-medium">Allouez un budget initial et ajoutez des notes sur les fournisseurs.</p>
        </div>

        <div class="space-y-6">
          <div class="space-y-2">
            <label class="text-[10px] font-black text-slate-400 uppercase tracking-widest">Budget Initial (XOF)</label>
            <input v-model.number="form.budget" type="number" placeholder="Ex: 500000"
              class="w-full p-6 bg-slate-900 text-white rounded-3xl outline-none font-black text-3xl placeholder:text-slate-700">
            <p v-if="errors.budget" class="text-rose-600 text-[10px] font-black uppercase">{{ errors.budget }}</p>
          </div>

          <div class="space-y-2">
            <label class="text-[10px] font-black text-slate-400 uppercase tracking-widest">Fournisseurs & Notes</label>
            <textarea v-model="form.notes" rows="5" placeholder="Détails sur l'achat des poussins, fournisseurs d'aliments..."
              class="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none font-bold"></textarea>
          </div>
        </div>
      </div>

      <!-- ÉTAPE 5: ÉQUIPE -->
      <div v-if="currentStep === 5" class="p-8 space-y-8 animate-in fade-in duration-500">
        <div class="space-y-2">
          <h2 class="text-xl font-black text-slate-900 uppercase tracking-tight">Constitution de l'équipe</h2>
          <p class="text-slate-500 font-medium">Assignez les experts qui suivront cette campagne.</p>
        </div>

        <div v-for="role in roles" :key="role.id" class="space-y-4">
          <label class="text-[10px] font-black text-slate-400 uppercase tracking-widest">{{ role.label }}s disponibles</label>
          <div class="flex flex-wrap gap-2">
            <button v-for="u in getUsersByRole(role.id)" :key="u._id" @click="toggleAssignment(u._id, role.id)"
              :class="['px-4 py-3 rounded-2xl border-2 transition-all font-bold text-sm', 
              isAssigned(u._id) ? 'border-blue-600 bg-blue-50 text-blue-700 shadow-lg shadow-blue-100' : 'border-slate-100 bg-white text-slate-500 hover:border-slate-200']">
              {{ u.name }}
            </button>
            <p v-if="getUsersByRole(role.id).length === 0" class="text-xs font-bold text-slate-300 italic">Aucun {{ role.label.toLowerCase() }} actif trouvé.</p>
          </div>
        </div>
      </div>

      <!-- ÉTAPE 6: RÉCAPITULATIF -->
      <div v-if="currentStep === 6" class="p-8 space-y-8 animate-in fade-in duration-500">
        <div class="space-y-2">
          <h2 class="text-xl font-black text-slate-900 uppercase tracking-tight">Récapitulatif Final</h2>
          <p class="text-slate-500 font-medium">Vérifiez les informations avant le lancement officiel.</p>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div class="space-y-6">
            <div class="p-6 bg-slate-50 rounded-3xl border border-slate-100 space-y-4">
              <h3 class="text-[10px] font-black text-slate-400 uppercase tracking-widest">Informations Clés</h3>
              <div class="space-y-2">
                <p class="text-lg font-black text-slate-800">{{ form.name }}</p>
                <p class="text-xs font-bold text-slate-500 uppercase tracking-widest">
                  <svg class="w-3 h-3 inline mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"></path>
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"></path>
                  </svg>
                  {{ store.departments.find(d => d._id === form.department)?.name }} • {{ currentCategory?.name }}
                </p>
                <div class="flex gap-4 mt-4">
                  <div class="text-[10px] font-black">DU {{ form.startDate }}</div>
                  <div class="text-[10px] font-black">AU {{ form.expectedEndDate }}</div>
                </div>
              </div>
            </div>

            <div class="p-6 bg-slate-50 rounded-3xl border border-slate-100 space-y-4">
              <h3 class="text-[10px] font-black text-slate-400 uppercase tracking-widest">Objectifs & Cibles</h3>
              <ul class="space-y-2 text-sm font-bold text-slate-700">
                <li v-for="sc in form.speciesCategories" :key="sc.name">
                  <svg class="w-3 h-3 inline mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"></path>
                  </svg>
                  {{ sc.name }} : {{ sc.animalCount }} unités
                </li>
                <li v-if="form.goalMetrics.targetWeight">
                  <svg class="w-3 h-3 inline mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 6h18M7 12h10M7 18h10"></path>
                  </svg>
                  Poids cible : {{ form.goalMetrics.targetWeight }} kg
                </li>
                <li v-if="form.goalMetrics.targetAge">
                  <svg class="w-3 h-3 inline mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                  </svg>
                  Âge cible : {{ form.goalMetrics.targetAge }} jours
                </li>
              </ul>
            </div>
          </div>

          <div class="space-y-6">
            <div class="p-6 bg-blue-600 rounded-3xl text-white space-y-4 shadow-xl shadow-blue-200">
              <h3 class="text-[10px] font-black opacity-60 uppercase tracking-widest">Budget Alloué</h3>
              <p class="text-4xl font-black">{{ new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'XOF' }).format(form.budget || 0) }}</p>
            </div>

            <div class="p-6 bg-slate-50 rounded-3xl border border-slate-100 space-y-4">
              <h3 class="text-[10px] font-black text-slate-400 uppercase tracking-widest">Équipe mobilisée</h3>
              <div class="flex flex-wrap gap-2">
                <span v-for="a in form.assignedAgents" :key="a.userId" class="px-3 py-1 bg-white border border-slate-200 rounded-full text-[10px] font-black text-slate-600 uppercase">
                  {{ users.find(u => u._id === a.userId)?.name }} ({{ a.role }})
                </span>
                <p v-if="form.assignedAgents.length === 0" class="text-xs font-bold text-slate-400 italic">Aucun membre assigné.</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- FOOTER: ACTIONS -->
      <footer class="p-8 bg-slate-50 border-t border-slate-100 flex flex-col md:flex-row justify-between gap-4">
        <div class="flex gap-3">
          <button v-if="currentStep > 1" @click="prevStep"
            class="px-8 py-4 bg-white border border-slate-200 text-slate-600 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-slate-100 transition-all">
            Précédent
          </button>
          <button v-if="currentStep < totalSteps" @click="nextStep"
            class="px-8 py-4 bg-blue-600 text-white rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-blue-700 transition-all shadow-lg shadow-blue-200">
            Suivant
          </button>
        </div>

        <div class="flex gap-3">
          <button v-if="currentStep === totalSteps" @click="handleSubmit('preparation')" :disabled="isSubmitting"
            class="px-8 py-4 bg-white border-2 border-slate-900 text-slate-900 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-slate-900 hover:text-white transition-all">
            Enregistrer Brouillon
          </button>
          <button v-if="currentStep === totalSteps" @click="handleSubmit('active')" :disabled="isSubmitting"
            class="px-8 py-4 bg-slate-900 text-white rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-black transition-all shadow-xl shadow-slate-300">
            Valider & Lancer
          </button>
        </div>
      </footer>
    </div>
  </div>
</template>

<style scoped>
.animate-in {
  animation: fadeIn 0.4s ease-out;
}
@keyframes fadeIn {
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: translateY(0); }
}
</style>
