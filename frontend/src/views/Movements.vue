<script setup>
import { ref, onMounted, computed } from 'vue';
import { animalService } from '@/services/animal.service.js';
import { useCampaignStore } from '@/stores/campaign.store.js';
import { notifyError } from '@/utils/notifications.js';

const animals = ref([]);
const campaignStore = useCampaignStore();
const loading = ref(true);
const selectedCampaign = ref('');
const selectedType = ref('');

const loadData = async () => {
  loading.value = true;
  try {
    const res = await animalService.getAll();
    animals.value = res.data?.data || res.data || [];
    await campaignStore.fetchCampaigns();
  } catch (err) {
    notifyError("Erreur lors du chargement des mouvements");
  } finally {
    loading.value = false;
  }
};

const movements = computed(() => {
  const allMovements = [];
  
  animals.value.forEach(animal => {
    // Arrivée
    allMovements.push({
      id: `${animal._id}-arrival`,
      animalId: animal._id,
      tag: animal.tagNumber,
      type: 'Arrivée',
      date: animal.purchaseDate || animal.createdAt,
      campaign: animal.campaign?.name || 'N/A',
      campaignId: animal.campaign?._id || animal.campaign,
      details: `Arrivée de ${animal.nom || animal.tagNumber}`,
      color: 'text-green-600',
      bgColor: 'bg-green-100'
    });

    // Vente
    if (animal.healthStatus === 'sold' || animal.statut === 'sold' || animal.saleDate) {
      allMovements.push({
        id: `${animal._id}-sale`,
        animalId: animal._id,
        tag: animal.tagNumber,
        type: 'Vente',
        date: animal.saleDate || animal.updatedAt,
        campaign: animal.campaign?.name || 'N/A',
        campaignId: animal.campaign?._id || animal.campaign,
        details: `Vente de ${animal.nom || animal.tagNumber} - ${animal.salePrice || 0} XOF`,
        color: 'text-blue-600',
        bgColor: 'bg-blue-100'
      });
    }

    // Mortalité
    if (animal.healthStatus === 'dead' || animal.statut === 'dead') {
      allMovements.push({
        id: `${animal._id}-death`,
        animalId: animal._id,
        tag: animal.tagNumber,
        type: 'Mortalité',
        date: animal.updatedAt,
        campaign: animal.campaign?.name || 'N/A',
        campaignId: animal.campaign?._id || animal.campaign,
        details: `Mortalité déclarée pour ${animal.nom || animal.tagNumber}`,
        color: 'text-red-600',
        bgColor: 'bg-red-100'
      });
    }
  });

  return allMovements
    .filter(m => {
      const matchesCampaign = !selectedCampaign.value || m.campaignId === selectedCampaign.value;
      const matchesType = !selectedType.value || m.type === selectedType.value;
      return matchesCampaign && matchesType;
    })
    .sort((a, b) => new Date(b.date) - new Date(a.date));
});

const stats = computed(() => {
  const total = animals.value.length;
  const dead = animals.value.filter(a => a.healthStatus === 'dead' || a.statut === 'dead').length;
  const sold = animals.value.filter(a => a.healthStatus === 'sold' || a.statut === 'sold').length;
  
  return {
    total,
    dead,
    sold,
    mortalityRate: total > 0 ? ((dead / total) * 100).toFixed(1) : 0,
    saleRate: total > 0 ? ((sold / total) * 100).toFixed(1) : 0
  };
});

const formatDate = (dateStr) => {
  if (!dateStr) return 'N/A';
  return new Date(dateStr).toLocaleDateString('fr-FR', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
};

onMounted(loadData);
</script>

<template>
  <div class="p-8 space-y-8 bg-gray-50 min-h-screen">
    <div>
      <h1 class="text-3xl font-black text-gray-900">Journal des Mouvements</h1>
      <p class="text-gray-500 font-medium">Suivi des entrées, sorties et mortalités</p>
    </div>

    <!-- Stats -->
    <div class="grid grid-cols-1 md:grid-cols-4 gap-6">
      <div class="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
        <p class="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">Total Effectif</p>
        <p class="text-3xl font-black text-gray-800">{{ stats.total }}</p>
      </div>
      <div class="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
        <p class="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">Taux Mortalité</p>
        <p class="text-3xl font-black text-red-600">{{ stats.mortalityRate }}%</p>
      </div>
      <div class="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
        <p class="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">Taux de Vente</p>
        <p class="text-3xl font-black text-blue-600">{{ stats.saleRate }}%</p>
      </div>
      <div class="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
        <p class="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">Ventes Totales</p>
        <p class="text-3xl font-black text-green-600">{{ stats.sold }}</p>
      </div>
    </div>

    <!-- Filters -->
    <div class="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex flex-wrap gap-4">
      <div class="flex-1 min-w-[200px]">
        <label class="block text-[10px] font-black text-gray-400 uppercase mb-1 ml-1">Campagne</label>
        <select v-model="selectedCampaign" class="w-full bg-gray-50 border-none rounded-lg focus:ring-2 focus:ring-green-500 font-medium">
          <option value="">Toutes les campagnes</option>
          <option v-for="camp in campaignStore.campaigns" :key="camp._id" :value="camp._id">{{ camp.name }}</option>
        </select>
      </div>
      <div class="flex-1 min-w-[200px]">
        <label class="block text-[10px] font-black text-gray-400 uppercase mb-1 ml-1">Type de mouvement</label>
        <select v-model="selectedType" class="w-full bg-gray-50 border-none rounded-lg focus:ring-2 focus:ring-green-500 font-medium">
          <option value="">Tous les types</option>
          <option value="Arrivée">Arrivées</option>
          <option value="Vente">Ventes</option>
          <option value="Mortalité">Mortalités</option>
        </select>
      </div>
      <div class="flex items-end">
        <button @click="loadData" class="px-6 py-2 bg-gray-800 text-white rounded-lg font-bold hover:bg-gray-900 transition-colors">
          Rafraîchir
        </button>
      </div>
    </div>

    <!-- Journal Table -->
    <div class="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
      <div v-if="loading" class="p-20 text-center">
        <div class="animate-spin h-10 w-10 border-4 border-green-500 border-t-transparent rounded-full mx-auto mb-4"></div>
        <p class="text-gray-500 font-bold">Chargement du journal...</p>
      </div>
      <div v-else-if="movements.length === 0" class="p-20 text-center text-gray-400 font-medium">
        Aucun mouvement enregistré pour le moment.
      </div>
      <table v-else class="w-full text-left">
        <thead>
          <tr class="bg-gray-50 text-[10px] font-black text-gray-400 uppercase tracking-widest">
            <th class="px-6 py-4">Date</th>
            <th class="px-6 py-4">Type</th>
            <th class="px-6 py-4">Animal / Tag</th>
            <th class="px-6 py-4">Campagne</th>
            <th class="px-6 py-4">Détails</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-gray-50">
          <tr v-for="m in movements" :key="m.id" class="hover:bg-gray-50/50 transition-colors">
            <td class="px-6 py-4 text-sm font-bold text-gray-600">{{ formatDate(m.date) }}</td>
            <td class="px-6 py-4">
              <span :class="[m.bgColor, m.color]" class="px-3 py-1 rounded-full text-[10px] font-black uppercase">
                {{ m.type }}
              </span>
            </td>
            <td class="px-6 py-4 text-sm font-medium text-gray-800">#{{ m.tag }}</td>
            <td class="px-6 py-4 text-sm font-medium text-gray-500">{{ m.campaign }}</td>
            <td class="px-6 py-4 text-sm text-gray-600">{{ m.details }}</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>
