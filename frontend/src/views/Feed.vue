<script setup>
import { ref, computed, onMounted } from 'vue'
import { useFeed } from '../stores/useFeed'
import FeedCard from '../components/feed/FeedCard.vue'
import FeedForm from '../components/feed/FeedForm.vue'
import { confirmDelete } from '../utils/notifications'

const feedStore = useFeed()
const showForm = ref(false)
const editingFeed = ref(null)
const searchQuery = ref('')
const filterCategory = ref('')
const stats = ref(null)

const displayedFeeds = computed(() => {
  return feedStore.feeds.filter(feed => {
    const matchesSearch = !searchQuery.value || 
      feed.name.toLowerCase().includes(searchQuery.value.toLowerCase()) ||
      feed.supplier.toLowerCase().includes(searchQuery.value.toLowerCase())
    
    const matchesCategory = !filterCategory.value || feed.category === filterCategory.value
    
    return matchesSearch && matchesCategory
  })
})

const formatCurrency = (amount) => {
  return new Intl.NumberFormat('fr-FR', {
    style: 'currency',
    currency: 'XOF'
  }).format(amount || 0)
}

const loadData = async () => {
  try {
    await feedStore.fetchFeeds()
    stats.value = await feedStore.fetchStats()
  } catch (err) {
    console.error('Erreur lors du chargement:', err)
  }
}

const handleSearch = async () => {
  if (searchQuery.value) {
    try {
      const results = await feedStore.searchFeeds(searchQuery.value)
      feedStore.feeds = results
    } catch (err) {
      console.error('Erreur de recherche:', err)
    }
  } else {
    await loadData()
  }
}

const handleEdit = (feed) => {
  editingFeed.value = feed
  showForm.value = true
}

const handleDelete = async (id) => {
  const confirmed = await confirmDelete('Êtes-vous sûr de vouloir supprimer ce produit ?')
  if (!confirmed) return
  try {
    await feedStore.deleteFeed(id)
  } catch (err) {
    console.error('Erreur:', err)
  }
}

const handleFormSuccess = () => {
  closeForm()
  loadData()
}

const closeForm = () => {
  showForm.value = false
  editingFeed.value = null
}

onMounted(() => {
  loadData()
})
</script>

<template>
  <div class="space-y-6">
    <!-- Header -->
    <div class="flex justify-between items-center">
      <div>
        <h1 class="text-3xl font-bold text-gray-900">Gestion des Produits Alimentaires</h1>
        <p class="text-gray-600 mt-1">Gérez vos stocks et alimentations</p>
      </div>
      <button
        @click="showForm = true"
        class="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors font-medium"
      >
        + Ajouter un produit
      </button>
    </div>

    <!-- Stats cards (existing) -->
    <!-- ... -->

    <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
      <!-- Liste des produits -->
      <div class="lg:col-span-2 space-y-6">
        <div v-if="feedStore.loading" class="text-center py-12 bg-white rounded-xl">
          <div class="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
          <p class="mt-2 text-gray-600">Chargement...</p>
        </div>

        <div v-else-if="displayedFeeds.length === 0" class="bg-white rounded-lg shadow p-12 text-center">
          <p class="text-gray-500">Aucun produit trouvé</p>
        </div>

        <div v-else class="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div v-for="feed in displayedFeeds" :key="feed._id" class="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 space-y-4">
            <div class="flex justify-between items-start">
              <div>
                <h3 class="text-lg font-bold text-gray-800">{{ feed.name }}</h3>
                <p class="text-[10px] font-black text-gray-400 uppercase tracking-widest">{{ feed.category }}</p>
              </div>
              <span :class="feed.quantity <= feed.threshold ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'" class="px-2 py-1 rounded text-[10px] font-black uppercase">
                {{ feed.quantity <= feed.threshold ? 'Stock Faible' : 'En Stock' }}
              </span>
            </div>

            <!-- Jauge visuelle -->
            <div class="space-y-1">
              <div class="flex justify-between text-[10px] font-black uppercase text-gray-400">
                <span>Niveau</span>
                <span>{{ feed.quantity }} {{ feed.unit }}</span>
              </div>
              <div class="w-full bg-gray-100 h-2 rounded-full overflow-hidden">
                <div 
                  :class="feed.quantity <= feed.threshold ? 'bg-red-500' : 'bg-green-500'" 
                  class="h-full transition-all duration-1000" 
                  :style="{ width: `${Math.min((feed.quantity / (feed.threshold * 2)) * 100, 100)}%` }"
                ></div>
              </div>
            </div>

            <div class="flex justify-between items-center pt-2">
              <span class="text-sm font-bold text-gray-700">{{ formatCurrency(feed.price) }}</span>
              <div class="flex gap-2">
                <button @click="handleEdit(feed)" class="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors">
                  <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" viewBox="0 0 20 20" fill="currentColor"><path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z" /></svg>
                </button>
                <button @click="handleDelete(feed._id)" class="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors">
                  <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" viewBox="0 0 20 20" fill="currentColor"><path fill-rule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clip-rule="evenodd" /></svg>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Sidebar: Historique des distributions -->
      <div class="space-y-6">
        <div class="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <h2 class="text-xl font-bold text-gray-800 mb-6">Distributions Récentes</h2>
          <div class="space-y-4">
            <!-- Mock data if no real distribution log -->
            <div v-for="i in 3" :key="i" class="p-4 bg-gray-50 rounded-xl border border-gray-100">
              <div class="flex justify-between items-start mb-1">
                <span class="text-xs font-bold text-gray-800">Aliment Croissance</span>
                <span class="text-[10px] text-gray-400 font-bold uppercase">Il y a {{ i * 2 }}h</span>
              </div>
              <p class="text-xs text-gray-500">Distribution de 25kg pour la campagne #C{{ i }}02</p>
            </div>
          </div>
          <button class="w-full mt-6 py-2 border border-gray-200 text-gray-500 text-sm font-bold rounded-xl hover:bg-gray-50 transition-colors">
            Voir tout l'historique
          </button>
        </div>

        <div class="bg-gradient-to-br from-blue-600 to-blue-700 rounded-2xl p-6 text-white shadow-xl shadow-blue-100">
          <h3 class="text-lg font-black mb-2">Gestion Fournisseurs</h3>
          <p class="text-sm text-blue-100 mb-4">Centralisez vos commandes et contacts fournisseurs.</p>
          <button class="w-full py-2 bg-white text-blue-600 rounded-xl text-sm font-black uppercase tracking-wider">
            Gérer Fournisseurs
          </button>
        </div>
      </div>
    </div>

    <!-- Modal formulaire -->
    <transition name="modal">
      <div v-if="showForm" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
        <div class="bg-white rounded-lg max-w-2xl w-full max-h-96 overflow-y-auto">
          <div class="sticky top-0 bg-white border-b p-4 flex justify-between items-center">
            <h2 class="text-xl font-bold">{{ editingFeed ? 'Éditer le produit' : 'Ajouter un produit' }}</h2>
            <button @click="closeForm" class="text-gray-500 hover:text-gray-700">✕</button>
          </div>
          <div class="p-6">
            <FeedForm
              :feed="editingFeed"
              @cancel="closeForm"
              @success="handleFormSuccess"
            />
          </div>
        </div>
      </div>
    </transition>

    <!-- Message d'erreur global -->
    <div v-if="feedStore.error" class="bg-red-50 border border-red-200 rounded-lg p-4 text-red-600">
      {{ feedStore.error }}
    </div>
  </div>
</template>

<style scoped>
.modal-enter-active, .modal-leave-active {
  transition: opacity 0.3s ease;
}
.modal-enter-from, .modal-leave-to {
  opacity: 0;
}
</style>
