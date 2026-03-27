<template>
    <div v-if="store.loading && !campaign" class="flex flex-col items-center justify-center min-h-[400px] space-y-4">
        <div class="animate-spin rounded-full h-12 w-12 border-4 border-blue-600 border-t-transparent"></div>
        <p class="text-slate-500 animate-pulse font-medium">Chargement des données de campagne...</p>
    </div>

    <div v-else-if="campaign" class="max-w-7xl mx-auto p-4 md:p-8 space-y-8 animate-in fade-in duration-500">
        
        <!-- En-tête : espèce, département, dates, statut, équipe -->
        <header class="bg-white rounded-3xl border border-slate-200 p-6 md:p-8 shadow-sm">
            <div class="flex flex-col md:flex-row justify-between gap-6">
                <div class="space-y-4">
                    <div class="flex items-center gap-3">
                        <button @click="router.push('/campaigns')" class="p-2 hover:bg-slate-100 rounded-xl transition-colors">
                            <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
                        </button>
                        <span :class="statusClasses" class="px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border shadow-sm">
                            {{ statusLabel }}
                        </span>
                        <span class="px-3 py-1 bg-blue-50 text-blue-600 border border-blue-100 rounded-full text-[10px] font-black uppercase tracking-widest">
                            <svg class="w-3 h-3 inline mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"></path>
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"></path>
                            </svg>
                            {{ campaign.department?.name }}
                        </span>
                    </div>
                    <div>
                        <h1 class="text-4xl font-black text-slate-900 tracking-tight">{{ campaign.name }}</h1>
                        <p class="text-slate-500 font-bold uppercase tracking-widest text-xs mt-1">
                            Espèce principale : {{ campaign.categoryId?.name || 'Multi-espèces' }}
                        </p>
                    </div>
                    <div class="flex flex-wrap gap-6 text-sm font-bold text-slate-400">
                        <div class="flex items-center gap-2">
                            <svg class="w-5 h-5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"></path>
                            </svg>
                            <span>Début : {{ formatDate(campaign.startDate) }}</span>
                        </div>
                        <div class="flex items-center gap-2">
                            <svg class="w-5 h-5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"></path>
                            </svg>
                            <span>Fin prévue : {{ formatDate(campaign.expectedEndDate) }}</span>
                        </div>
                        <div class="flex items-center gap-2">
                            <svg class="w-5 h-5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path>
                            </svg>
                            <span>Manager : {{ campaign.managerId?.name || 'Non assigné' }}</span>
                        </div>
                    </div>
                </div>

                <div class="flex flex-col gap-3 min-w-[200px]">
                    <button v-if="(userRole === 'admin' || userRole === 'manager') && campaign.status !== 'completed'" @click="handleStatusChange" :disabled="isUpdating"
                        class="w-full px-6 py-3 bg-slate-900 text-white rounded-2xl font-black text-sm hover:bg-black transition-all shadow-xl shadow-slate-200 disabled:opacity-50">
                        {{ campaign.status === 'preparation' ? 'DÉMARRER CAMPAGNE' : campaign.status === 'active' ? 'CLÔTURER CAMPAGNE' : 'CAMPAGNE TERMINÉE' }}
                    </button>
                    <button @click="router.push(`/campaigns/edit/${campaign._id}`)"
                        class="w-full px-6 py-3 bg-white border border-slate-200 text-slate-700 rounded-2xl font-black text-sm hover:bg-slate-50 transition-all">
                        MODIFIER INFOS
                    </button>
                </div>
            </div>
        </header>

        <!-- Objectifs en cours : poids, vente, production, budget -->
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div class="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-2">
                <p class="text-[10px] font-black text-slate-400 uppercase tracking-widest">Objectif Poids</p>
                <div class="flex items-end justify-between">
                    <p class="text-2xl font-black text-slate-800">{{ campaign.goalMetrics?.targetWeight || 'N/A' }} kg</p>
                    <span class="text-[10px] font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full">Cible</span>
                </div>
            </div>
            <div class="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-2">
                <p class="text-[10px] font-black text-slate-400 uppercase tracking-widest">Objectif Vente</p>
                <div class="flex items-end justify-between">
                    <p class="text-2xl font-black text-slate-800">{{ formatCurrency(campaign.goalMetrics?.targetPrice) || 'N/A' }}</p>
                    <span class="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">Unité</span>
                </div>
            </div>
            <div class="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-2">
                <p class="text-[10px] font-black text-slate-400 uppercase tracking-widest">Production Visée</p>
                <div class="flex items-end justify-between">
                    <p class="text-2xl font-black text-slate-800">{{ campaign.goalMetrics?.targetVolume || 'N/A' }}</p>
                    <span class="text-[10px] font-bold text-purple-600 bg-purple-50 px-2 py-0.5 rounded-full">Unités</span>
                </div>
            </div>
            <div class="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-2">
                <p class="text-[10px] font-black text-slate-400 uppercase tracking-widest">Budget Alloué</p>
                <div class="flex items-end justify-between">
                    <p class="text-2xl font-black text-slate-800">{{ formatCurrency(campaign.budget) }}</p>
                    <span :class="['text-[10px] font-bold px-2 py-0.5 rounded-full', budgetUsagePercent > 90 ? 'bg-rose-50 text-rose-600' : 'bg-slate-50 text-slate-600']">
                        {{ budgetUsagePercent }}% utilisé
                    </span>
                </div>
            </div>
        </div>

        <!-- Système d'onglets -->
        <div class="space-y-6">
            <nav class="flex flex-wrap gap-2 md:gap-4 border-b border-slate-200 pb-px overflow-x-auto no-scrollbar">
                <button v-for="tab in tabs" :key="tab.id" @click="activeTab = tab.id"
                    :class="['px-6 py-4 text-sm font-black uppercase tracking-widest transition-all whitespace-nowrap', 
                    activeTab === tab.id ? 'text-blue-600 border-b-2 border-blue-600 bg-blue-50/50' : 'text-slate-400 hover:text-slate-600 hover:bg-slate-50']">
                    <span v-html="tab.icon"></span> {{ tab.label }}
                </button>
            </nav>

            <!-- Actions Rapides par onglet -->
            <div class="flex justify-end gap-3">
                <button v-if="activeTab === 'animals'" @click="handleAddAnimal" class="px-4 py-2 bg-blue-600 text-white rounded-xl text-xs font-black shadow-lg shadow-blue-100 hover:bg-blue-700 transition-all">
                    AJOUTER ANIMAL
                </button>
                <button v-if="activeTab === 'growth'" @click="handleRecordWeight" class="px-4 py-2 bg-indigo-600 text-white rounded-xl text-xs font-black shadow-lg shadow-indigo-100 hover:bg-indigo-700 transition-all">
                    ENREGISTRER POIDS
                </button>
                <button v-if="activeTab === 'health'" @click="handleCreatePrescription" class="px-4 py-2 bg-rose-600 text-white rounded-xl text-xs font-black shadow-lg shadow-rose-100 hover:bg-rose-700 transition-all">
                    CRÉER PRESCRIPTION
                </button>
                <button v-if="activeTab === 'feed'" @click="handleDistributeFeed" class="px-4 py-2 bg-amber-600 text-white rounded-xl text-xs font-black shadow-lg shadow-amber-100 hover:bg-amber-700 transition-all">
                    DISTRIBUER ALIMENTS
                </button>
                <button v-if="activeTab === 'finance'" @click="handleAddTransaction" class="px-4 py-2 bg-emerald-600 text-white rounded-xl text-xs font-black shadow-lg shadow-emerald-100 hover:bg-emerald-700 transition-all">
                    AJOUTER TRANSACTION
                </button>
            </div>

            <!-- Contenu des onglets -->
            <div class="min-h-[400px]">
                <!-- Onglet Animaux -->
                <div v-if="activeTab === 'animals'" class="space-y-6">
                    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                        <div v-for="animal in details.animals" :key="animal._id" class="bg-white p-4 rounded-3xl border border-slate-100 shadow-sm hover:shadow-md transition-all group">
                            <div class="flex justify-between items-start mb-4">
                                <span class="px-2 py-0.5 bg-slate-100 text-slate-600 rounded text-[10px] font-black uppercase">{{ animal.tagNumber }}</span>
                                <span :class="['w-2 h-2 rounded-full', animal.healthStatus === 'healthy' ? 'bg-emerald-500' : 'bg-rose-500']"></span>
                            </div>
                            <img v-if="animal.qrCode" :src="animal.qrCode" alt="QR" class="w-full h-32 object-contain mb-4 bg-slate-50 rounded-2xl p-2">
                            <h4 class="font-black text-slate-800 text-sm truncate">{{ animal.name || animal.species }}</h4>
                            <div class="flex justify-between text-[10px] font-bold text-slate-400 mt-2">
                                <span>POIDS : {{ animal.weight }} kg</span>
                                <span>{{ animal.statut }}</span>
                            </div>
                        </div>
                    </div>
                    <div v-if="details.animals.length === 0" class="text-center py-20 bg-white rounded-3xl border-2 border-dashed border-slate-100">
                        <p class="text-4xl mb-4">
                            <svg class="w-12 h-12 mx-auto text-slate-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M9 12l2 2 4-4m7.5-2.25a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                            </svg>
                        </p>
                        <p class="text-slate-400 font-bold">Aucun animal dans cette campagne</p>
                    </div>
                </div>

                <!-- Onglet Croissance -->
                <div v-if="activeTab === 'growth'" class="space-y-6">
                    <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        <div class="lg:col-span-2 bg-white p-6 rounded-3xl border border-slate-200 shadow-sm h-[400px]">
                            <h3 class="text-sm font-black text-slate-800 uppercase tracking-widest mb-6">Évolution du poids moyen (kg)</h3>
                            <div v-if="details.averageGrowth.length > 0" class="h-full pb-8">
                                <LineChart :chart-data="growthChartData" :chart-options="chartOptions" />
                            </div>
                            <div v-else class="h-full flex items-center justify-center text-slate-400 font-bold italic">
                                Pas assez de données pour générer la courbe.
                            </div>
                        </div>
                        <div class="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-6">
                            <h3 class="text-sm font-black text-slate-800 uppercase tracking-widest">Anomalies détectées</h3>
                            <div class="space-y-4 overflow-y-auto max-h-[300px] no-scrollbar">
                                <div v-for="animal in weightAnomalies" :key="animal._id" class="p-4 bg-rose-50 border border-rose-100 rounded-2xl flex items-center gap-3">
                                    <svg class="w-5 h-5 text-amber-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.732-.833-2.502 0L4.314 16.5c-.77.833.192 2.5 1.732 2.5z"></path>
                                    </svg>
                                    <div>
                                        <p class="text-xs font-black text-rose-700 uppercase">{{ animal.tagNumber }}</p>
                                        <p class="text-[10px] font-bold text-rose-500">Perte de poids ou croissance lente</p>
                                    </div>
                                </div>
                                <div v-if="weightAnomalies.length === 0" class="text-center py-10">
                                    <p class="text-xs font-bold text-slate-400">Aucune anomalie de croissance détectée sur ce lot.</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Onglet Santé -->
                <div v-if="activeTab === 'health'" class="space-y-4">
                    <div v-for="presc in details.prescriptions" :key="presc._id" class="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm flex items-center justify-between gap-6">
                        <div class="flex items-center gap-4">
                            <div class="p-4 bg-rose-50 text-rose-600 rounded-2xl text-2xl">
                            <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"></path>
                            </svg>
                        </div>
                            <div>
                                <h4 class="font-black text-slate-800">{{ presc.diagnosis }}</h4>
                                <p class="text-xs text-slate-400 font-bold">Animal : {{ presc.animal?.name || presc.animal?.tagNumber }} • Dr. {{ presc.veteritarian?.name }}</p>
                            </div>
                        </div>
                        <div class="text-right">
                            <p class="text-xs font-black text-slate-800">{{ formatDate(presc.prescriptionDate) }}</p>
                            <span class="px-2 py-0.5 bg-rose-100 text-rose-700 rounded text-[10px] font-black uppercase mt-1 inline-block">
                                {{ presc.prescribedProducts?.length }} Produits
                            </span>
                        </div>
                    </div>
                    <div v-if="details.prescriptions.length === 0" class="text-center py-20 bg-white rounded-3xl border-2 border-dashed border-slate-100">
                        <p class="text-4xl mb-4">
                            <svg class="w-12 h-12 mx-auto text-slate-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M9 12l2 2 4-4m7.5-2.25a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                            </svg>
                        </p>
                        <p class="text-slate-400 font-bold">Aucun dossier médical enregistré</p>
                    </div>
                </div>

                <!-- Onglet Alimentation -->
                <div v-if="activeTab === 'feed'" class="space-y-4">
                    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        <div v-for="cons in details.consumptions" :key="cons._id" class="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm space-y-4">
                            <div class="flex justify-between items-start">
                                <div class="p-3 bg-amber-50 text-amber-600 rounded-xl text-xl">
                            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z"></path>
                            </svg>
                        </div>
                                <p class="text-xs font-black text-slate-400">{{ formatDate(cons.date) }}</p>
                            </div>
                            <div>
                                <h4 class="font-black text-slate-800">{{ cons.feed?.name }}</h4>
                                <p class="text-2xl font-black text-amber-600">{{ cons.quantity }} {{ cons.unit }}</p>
                            </div>
                            <div class="pt-4 border-t border-slate-50 flex items-center gap-2">
                                <div class="w-6 h-6 rounded-full bg-slate-100 flex items-center justify-center text-[10px] font-bold text-slate-500">
                                    {{ cons.distributedBy?.name?.charAt(0) }}
                                </div>
                                <p class="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">Par {{ cons.distributedBy?.name }}</p>
                            </div>
                        </div>
                    </div>
                    <div v-if="details.consumptions.length === 0" class="text-center py-20 bg-white rounded-3xl border-2 border-dashed border-slate-100">
                        <p class="text-4xl mb-4">
                            <svg class="w-12 h-12 mx-auto text-slate-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M9 12l2 2 4-4m7.5-2.25a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                            </svg>
                        </p>
                        <p class="text-slate-400 font-bold">Aucune distribution d'aliments enregistrée</p>
                    </div>
                </div>

                <!-- Onglet Finance -->
                <div v-if="activeTab === 'finance'" class="space-y-6">
                    <div class="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
                        <table class="w-full text-left">
                            <thead>
                                <tr class="bg-slate-50 text-[10px] font-black text-slate-400 uppercase tracking-widest">
                                    <th class="px-6 py-4">Date</th>
                                    <th class="px-6 py-4">Description</th>
                                    <th class="px-6 py-4">Catégorie</th>
                                    <th class="px-6 py-4 text-right">Montant</th>
                                </tr>
                            </thead>
                            <tbody class="divide-y divide-slate-100">
                                <tr v-for="trans in details.transactions" :key="trans._id" class="hover:bg-slate-50/50 transition-colors">
                                    <td class="px-6 py-4 text-xs font-bold text-slate-500">{{ formatDate(trans.date) }}</td>
                                    <td class="px-6 py-4 font-bold text-slate-800">{{ trans.description }}</td>
                                    <td class="px-6 py-4">
                                        <span class="px-2 py-0.5 bg-slate-100 text-slate-600 rounded text-[10px] font-black uppercase">
                                            {{ trans.category }}
                                        </span>
                                    </td>
                                    <td :class="['px-6 py-4 text-right font-black', trans.type === 'expense' ? 'text-rose-600' : 'text-emerald-600']">
                                        {{ trans.type === 'expense' ? '-' : '+' }} {{ formatCurrency(trans.amount) }}
                                    </td>
                                </tr>
                            </tbody>
                        </table>
                        <div v-if="details.transactions.length === 0" class="py-20 text-center text-slate-400 font-bold italic">
                            Aucune transaction financière liée à cette campagne.
                        </div>
                    </div>
                </div>
            </div>
        </div>

        <!-- Modals (à implémenter) -->
        <div v-if="showAddAnimalModal" class="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div class="bg-white rounded-3xl p-8 max-w-md w-full shadow-2xl">
                <h3 class="text-xl font-black text-slate-900 mb-4">Ajouter un animal</h3>
                <p class="text-slate-500 mb-6 font-medium text-sm">Le formulaire d'ajout d'animal pour cette campagne est en cours de finalisation.</p>
                <button @click="showAddAnimalModal = false" class="w-full py-3 bg-slate-900 text-white rounded-2xl font-black text-sm">FERMER</button>
            </div>
        </div>
        <!-- ... autres modals similaires ... -->

    </div>

    <div v-else class="text-center py-24 bg-white m-6 rounded-3xl border border-dashed border-slate-200">
        <div class="text-6xl mb-4">🔍</div>
        <h2 class="text-xl font-bold text-slate-800">Campagne introuvable</h2>
        <p class="text-slate-500 mt-2 mb-6">Elle a peut-être été supprimée ou l'ID est incorrect.</p>
        <button @click="router.push('/campaigns')" class="px-6 py-2 bg-slate-800 text-white rounded-xl font-bold">
            Retour à la liste
        </button>
    </div>
</template>

<script setup>
import { ref, onMounted, computed, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useCampaignStore } from '@/stores/campaign.store.js'
import { useHealth } from '@/stores/useHealth.js'
import { useFeed } from '@/stores/useFeed.js'
import { notifyError, notifySuccess, notifyWarning, confirmAction } from '@/utils/notifications'
import LineChart from '@/components/dashboard/LineChart.vue'
import Swal from 'sweetalert2'

const route = useRoute()
const router = useRouter()
const store = useCampaignStore()
const feedStore = useFeed()
const healthStore = useHealth()

const user = JSON.parse(localStorage.getItem('user') || '{}')
const userRole = user.role

// ÉTATS LOCAUX
const activeTab = ref('animals')
const isUpdating = ref(false)
const tabLoading = ref({
  animals: false,
  growth: false,
  health: false,
  feed: false,
  finance: false
})

// Watcher pour charger les données de l'onglet actif
watch(activeTab, async (newTab) => {
  const id = route.params.id
  if (!id || !campaign.value) return
  
  // Charger les données spécifiques à l'onglet si nécessaire
  switch (newTab) {
    case 'animals':
      if (!details.value.animals?.length) {
        tabLoading.value.animals = true
        try {
          await store.fetchCampaignAnimals(id)
        } finally {
          tabLoading.value.animals = false
        }
      }
      break
    case 'health':
      if (!details.value.prescriptions?.length) {
        tabLoading.value.health = true
        try {
          await store.fetchCampaignPrescriptions(id)
        } finally {
          tabLoading.value.health = false
        }
      }
      break
    case 'feed':
      if (!details.value.consumptions?.length) {
        tabLoading.value.feed = true
        try {
          await store.fetchCampaignConsumptions(id)
        } finally {
          tabLoading.value.feed = false
        }
      }
      break
    case 'finance':
      if (!details.value.transactions?.length) {
        tabLoading.value.finance = true
        try {
          await store.fetchCampaignTransactions(id)
        } finally {
          tabLoading.value.finance = false
        }
      }
      break
    case 'growth':
      // La croissance est chargée avec les détails de base
      if (!details.value.averageGrowth?.length) {
        tabLoading.value.growth = true
        try {
          await store.fetchCampaignFullDetails(id)
        } finally {
          tabLoading.value.growth = false
        }
      }
      break
  }
})

const tabs = [
    { id: 'animals', label: 'Animaux', icon: '<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"></path></svg>' },
    { id: 'growth', label: 'Poids / Croissance', icon: '<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"></path></svg>' },
    { id: 'health', label: 'Santé', icon: '<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"></path></svg>' },
    { id: 'feed', label: 'Alimentation', icon: '<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z"></path></svg>' },
    { id: 'finance', label: 'Transactions', icon: '<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>' }
]

// DATA COMPUTED
const campaign = computed(() => store.currentCampaign)
const details = computed(() => store.campaignDetails)

// Optimisation : mise en cache des formatters
const formatDate = (dateStr) => {
    if (!dateStr) return '...'
    // Utiliser un cache simple pour éviter les recalculs
    const cacheKey = `date_${dateStr}`
    if (!formatDate.cache) formatDate.cache = new Map()
    if (formatDate.cache.has(cacheKey)) return formatDate.cache.get(cacheKey)
    
    const formatted = new Date(dateStr).toLocaleDateString('fr-FR', {
        day: 'numeric',
        month: 'short'
    })
    formatDate.cache.set(cacheKey, formatted)
    return formatted
}

const formatCurrency = (val) => {
    if (!val && val !== 0) return '...'
    // Utiliser un cache simple pour les montants fréquents
    const cacheKey = `curr_${val}`
    if (!formatCurrency.cache) formatCurrency.cache = new Map()
    if (formatCurrency.cache.has(cacheKey)) return formatCurrency.cache.get(cacheKey)
    
    const formatted = new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'XOF', minimumFractionDigits: 0 }).format(val)
    formatCurrency.cache.set(cacheKey, formatted)
    return formatted
}

// Optimiser les computed properties avec des dépendances plus précises
const budgetUsagePercent = computed(() => {
    if (!campaign.value?.budget) return 0
    const totalCost = campaign.value.totalCost || 0
    const budget = campaign.value.budget
    return Math.min(100, Math.round((totalCost / budget) * 100))
})

const growthChartData = computed(() => {
    const growth = details.value.averageGrowth || []
    if (!growth.length) return { labels: [], datasets: [] }
    
    return {
        labels: growth.map(d => formatDate(d.date)),
        datasets: [{
            label: 'Poids moyen (kg)',
            data: growth.map(d => d.averageWeight),
            borderColor: 'rgb(59, 130, 246)',
            backgroundColor: 'rgba(59, 130, 246, 0.1)',
            tension: 0.4
        }]
    }
})

const weightAnomalies = computed(() => {
    const animals = details.value.animals || []
    return animals.filter(animal => {
        if (!animal.growthHistory || animal.growthHistory.length < 2) return false
        
        const lastWeight = animal.growthHistory[animal.growthHistory.length - 1].weight
        const prevWeight = animal.growthHistory[animal.growthHistory.length - 2].weight
        
        // Détecter une perte de poids ou une croissance très faible
        return lastWeight < prevWeight || (lastWeight - prevWeight) < 0.1
    })
})

const statusClasses = computed(() => {
    const s = campaign.value?.status
    const statusLabels = {
        'preparation': 'bg-amber-100 text-amber-700 border-amber-200',
        'active': 'bg-emerald-100 text-emerald-700 border-emerald-200',
        'completed': 'bg-slate-100 text-slate-700 border-slate-200'
    }
    return statusLabels[s] || 'bg-blue-100 text-blue-700 border-blue-200'
})

const statusLabel = computed(() => {
    const s = campaign.value?.status
    const labels = {
        'preparation': 'Préparation',
        'active': 'En cours',
        'completed': 'Clôturée'
    }
    return labels[s] || s
})

const chartOptions = computed(() => ({
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
        legend: { display: false }
    },
    scales: {
        y: {
            beginAtZero: true,
            grid: { color: 'rgba(0,0,0,0.05)' }
        },
        x: {
            grid: { display: false }
        }
    }
}))

// ACTIONS RAPIDES
const handleAddAnimal = async () => {
    const { value: formValues } = await Swal.fire({
        title: 'Ajouter un animal',
        html: `
            <div class="space-y-4 text-left">
                <label class="block text-[10px] font-black text-slate-400 uppercase mb-1">Identification</label>
                <input id="swal-tag" class="swal2-input !w-full !m-0" placeholder="Numéro de marquage (Tag)">
                
                <label class="block text-[10px] font-black text-slate-400 uppercase mb-1 mt-4">Nom de l'animal</label>
                <input id="swal-name" class="swal2-input !w-full !m-0" placeholder="Nom (Optionnel)">
                
                <div class="grid grid-cols-2 gap-2 mt-4">
                    <div>
                        <label class="block text-[10px] font-black text-slate-400 uppercase mb-1">Poids (kg)</label>
                        <input id="swal-weight" type="number" class="swal2-input !w-full !m-0" placeholder="Initial">
                    </div>
                    <div>
                        <label class="block text-[10px] font-black text-slate-400 uppercase mb-1">Espèce</label>
                        <input id="swal-species" class="swal2-input !w-full !m-0" value="${campaign.value.categoryId?.name || ''}" disabled>
                    </div>
                </div>
            </div>
        `,
        focusConfirm: false,
        showCancelButton: true,
        confirmButtonText: 'Ajouter',
        preConfirm: () => {
            const tag = document.getElementById('swal-tag').value
            const weight = document.getElementById('swal-weight').value
            if (!tag || !weight) {
                Swal.showValidationMessage('Le tag et le poids sont requis')
                return false
            }
            return {
                tagNumber: tag,
                nom: document.getElementById('swal-name').value || tag,
                weight: Number(weight),
                currentWeight: Number(weight),
                campaign: campaign.value._id,
                department: campaign.value.department._id,
                espece: campaign.value.categoryId?.name || 'Inconnue',
                growthHistory: [{ date: new Date(), weight: Number(weight) }]
            }
        }
    })

    if (formValues) {
        const res = await store.addAnimal(formValues)
        if (res.success) {
            notifySuccess("Animal ajouté")
            await store.fetchCampaignFullDetails(campaign.value._id)
        } else {
            notifyError(res.error)
        }
    }
}

const handleRecordWeight = async () => {
    const animalOptions = Object.fromEntries(details.value.animals.map(a => [a._id, `${a.tagNumber} - ${a.name || a.espece}`]))
    
    const { value: animalId } = await Swal.fire({
        title: 'Sélectionner l\'animal',
        input: 'select',
        inputOptions: animalOptions,
        inputPlaceholder: 'Choisir un animal',
        showCancelButton: true
    })

    if (animalId) {
        const { value: weight } = await Swal.fire({
            title: 'Nouveau poids',
            input: 'number',
            inputLabel: 'Poids en kg',
            inputPlaceholder: 'Ex: 4.5',
            showCancelButton: true
        })

        if (weight) {
            const res = await store.recordWeight(animalId, Number(weight), new Date())
            if (res.success) notifySuccess("Poids enregistré")
            else notifyError(res.error)
        }
    }
}

const handleDistributeFeed = async () => {
    await feedStore.fetchFeeds()
    const feedOptions = Object.fromEntries(feedStore.feeds.map(f => [f._id, `${f.name} (Stock: ${f.stock} ${f.unit})`]))

    const { value: formValues } = await Swal.fire({
        title: 'Distribuer des aliments',
        html: `
            <div class="space-y-4">
                <select id="swal-feed" class="swal2-input !w-full !m-0">
                    <option value="">Choisir un aliment</option>
                    ${Object.entries(feedOptions).map(([id, label]) => `<option value="${id}">${label}</option>`).join('')}
                </select>
                <div class="flex gap-2">
                    <input id="swal-qty" type="number" class="swal2-input !w-full !m-0" placeholder="Quantité">
                    <span class="flex items-center text-slate-400 font-bold px-3">Unité</span>
                </div>
                <input id="swal-notes" class="swal2-input !w-full !m-0" placeholder="Notes (Optionnel)">
            </div>
        `,
        focusConfirm: false,
        showCancelButton: true,
        confirmButtonText: 'Distribuer',
        cancelButtonText: 'Annuler',
        preConfirm: () => {
            const feedId = document.getElementById('swal-feed').value
            const quantity = document.getElementById('swal-qty').value
            if (!feedId || !quantity) {
                Swal.showValidationMessage('L\'aliment et la quantité sont requis')
                return false
            }
            const selectedFeed = feedStore.feeds.find(f => f._id === feedId)
            return {
                feed: feedId,
                quantity: Number(quantity),
                unit: selectedFeed ? selectedFeed.unit : 'kg',
                campaign: campaign.value._id,
                notes: document.getElementById('swal-notes').value,
                distributedBy: user.id,
                date: new Date()
            }
        }
    })

    if (formValues) {
        const res = await store.distributeFeed(formValues)
        if (res.success) notifySuccess("Aliments distribués")
        else notifyError(res.error)
    }
}

const handleCreatePrescription = async () => {
    await healthStore.fetchProducts()
    const animalOptions = Object.fromEntries(details.value.animals.map(a => [a._id, `${a.tagNumber} - ${a.name || a.espece}`]))
    const productOptions = Object.fromEntries(healthStore.products.map(p => [p._id, `${p.name} (${p.type})`]))

    const { value: formValues } = await Swal.fire({
        title: 'Nouvelle Prescription',
        html: `
            <div class="space-y-4 text-left">
                <label class="block text-[10px] font-black text-slate-400 uppercase mb-1">Animal concerné</label>
                <select id="swal-animal" class="swal2-input !w-full !m-0">
                    <option value="">Choisir un animal</option>
                    ${Object.entries(animalOptions).map(([id, label]) => `<option value="${id}">${label}</option>`).join('')}
                </select>
                
                <label class="block text-[10px] font-black text-slate-400 uppercase mb-1 mt-4">Diagnostic</label>
                <input id="swal-diag" class="swal2-input !w-full !m-0" placeholder="Ex: Infection respiratoire">
                
                <label class="block text-[10px] font-black text-slate-400 uppercase mb-1 mt-4">Produit à prescrire</label>
                <select id="swal-product" class="swal2-input !w-full !m-0">
                    <option value="">Choisir un produit</option>
                    ${Object.entries(productOptions).map(([id, label]) => `<option value="${id}">${label}</option>`).join('')}
                </select>

                <div class="grid grid-cols-2 gap-2 mt-4">
                    <div>
                        <label class="block text-[10px] font-black text-slate-400 uppercase mb-1">Quantité</label>
                        <input id="swal-p-qty" type="number" class="swal2-input !w-full !m-0" placeholder="Ex: 5">
                    </div>
                    <div>
                        <label class="block text-[10px] font-black text-slate-400 uppercase mb-1">Durée (jours)</label>
                        <input id="swal-p-dur" type="number" class="swal2-input !w-full !m-0" placeholder="Ex: 7">
                    </div>
                </div>
            </div>
        `,
        focusConfirm: false,
        showCancelButton: true,
        confirmButtonText: 'Créer',
        preConfirm: () => {
            const animal = document.getElementById('swal-animal').value
            const diag = document.getElementById('swal-diag').value
            const product = document.getElementById('swal-product').value
            const qty = document.getElementById('swal-p-qty').value
            const dur = document.getElementById('swal-p-dur').value

            if (!animal || !diag || !product || !qty || !dur) {
                Swal.showValidationMessage('Tous les champs sont requis')
                return false
            }

            const selectedProd = healthStore.products.find(p => p._id === product)
            
            return {
                animal,
                campaign: campaign.value._id,
                diagnosis: diag,
                prescribedProducts: [{
                    product,
                    quantity: Number(qty),
                    cost: (selectedProd?.unitPrice || 0) * Number(qty),
                    dosage: {
                        amount: selectedProd?.dosage?.amount || 1,
                        unit: selectedProd?.dosage?.unit || 'ml',
                        frequency: selectedProd?.dosage?.frequency || '1x/jour',
                        duration: Number(dur)
                    }
                }],
                startDate: new Date(),
                endDate: new Date(Date.now() + Number(dur) * 24 * 60 * 60 * 1000),
                totalCost: (selectedProd?.unitPrice || 0) * Number(qty)
            }
        }
    })

    if (formValues) {
        const res = await store.addPrescription(formValues)
        if (res.success) {
            notifySuccess("Prescription créée")
            await store.fetchCampaignFullDetails(campaign.value._id)
        } else {
            notifyError(res.error)
        }
    }
}

const handleAddTransaction = async () => {
    const { value: formValues } = await Swal.fire({
        title: 'Nouvelle transaction',
        html: `
            <div class="space-y-4">
                <select id="swal-type" class="swal2-input !w-full !m-0">
                    <option value="expense">Dépense</option>
                    <option value="income">Recette</option>
                </select>
                <input id="swal-desc" class="swal2-input !w-full !m-0" placeholder="Description">
                <input id="swal-amount" type="number" class="swal2-input !w-full !m-0" placeholder="Montant (XOF)">
                <select id="swal-cat" class="swal2-input !w-full !m-0">
                    <optgroup label="Dépenses">
                        <option value="Alimentation">Alimentation</option>
                        <option value="Santé animale">Santé animale</option>
                        <option value="Main d'œuvre">Main d'œuvre</option>
                        <option value="Équipement">Équipement</option>
                        <option value="Autres dépenses">Autres dépenses</option>
                    </optgroup>
                    <optgroup label="Revenus">
                        <option value="Vente d'animaux">Vente d'animaux</option>
                        <option value="Vente de viande">Vente de viande</option>
                        <option value="Subventions">Subventions</option>
                    </optgroup>
                </select>
            </div>
        `,
        focusConfirm: false,
        showCancelButton: true,
        confirmButtonText: 'Enregistrer',
        preConfirm: () => {
            const desc = document.getElementById('swal-desc').value
            const amount = document.getElementById('swal-amount').value
            if (!desc || !amount) {
                Swal.showValidationMessage('La description et le montant sont requis')
                return false
            }
            return {
                type: document.getElementById('swal-type').value,
                description: desc,
                amount: Number(amount),
                category: document.getElementById('swal-cat').value,
                campaign: campaign.value._id,
                date: new Date(),
                recordedBy: user.id
            }
        }
    })

    if (formValues) {
        const res = await store.addTransaction(formValues)
        if (res.success) {
            notifySuccess("Transaction enregistrée")
            await store.fetchCampaignFullDetails(campaign.value._id)
        } else {
            notifyError(res.error)
        }
    }
}

const handleStatusChange = async () => {
    let nextStatus;
    let label;
    
    if (campaign.value.status === 'preparation') {
        nextStatus = 'active';
        label = 'Démarrer';
    } else if (campaign.value.status === 'active') {
        nextStatus = 'completed';
        label = 'Clôturer';
    } else {
        // Si déjà complétée, on ne peut plus changer le statut
        notifyWarning('Cette campagne est déjà clôturée');
        return;
    }
    
    const result = await confirmAction(`${label} cette campagne ?`)
    if (!result) return

    isUpdating.value = true
    try {
        const res = await store.updateCampaign(campaign.value._id, { 
            status: nextStatus,
            actualEndDate: nextStatus === 'completed' ? new Date() : null
        })
        
        if (res.success) {
            notifySuccess(`Campagne ${label.toLowerCase()}e avec succès`)
            await store.fetchCampaignFullDetails(campaign.value._id)
        } else {
            notifyError(res.error)
        }
    } catch (err) {
        notifyError("Erreur lors du changement de statut")
    } finally {
        isUpdating.value = false
    }
}

onMounted(async () => {
    const id = route.params.id
    if (id) {
      // Charger uniquement les données de base au démarrage
      await store.fetchCampaignById(id)
    }
})

</script>

<style scoped>
.no-scrollbar::-webkit-scrollbar { display: none; }
.no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }

.animate-in {
    animation: fadeIn 0.4s ease-out;
}
@keyframes fadeIn {
    from { opacity: 0; transform: translateY(10px); }
    to { opacity: 1; transform: translateY(0); }
}
</style>
