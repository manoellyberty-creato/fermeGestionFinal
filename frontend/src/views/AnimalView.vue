<script setup>
import { ref, onMounted, computed, watch } from 'vue';
import { useAnimals } from '@/stores/useAnimals.js';
import { useCampaignStore } from '@/stores/campaign.store.js';
import { animalService } from '@/services/animal.service.js';
import { notifyError, notifySuccess } from '@/utils/notifications.js';
import { useRoute, useRouter } from 'vue-router';
import { getAnimalPrescriptions } from '@/services/health.service.js';
import Swal from 'sweetalert2';

const route = useRoute();
const router = useRouter();
const animalStore = useAnimals();
const campaignStore = useCampaignStore();

const user = JSON.parse(localStorage.getItem('user') || '{}');
const userRole = user.role;

// États locaux
const searchQuery = ref('');
const selectedCampaign = ref('');
const selectedSpecies = ref('');
const selectedStatus = ref('');
const selectedAnimal = ref(null);
const animalPrescriptions = ref([]);
const loadingPrescriptions = ref(false);
const showScanner = ref(false);
const videoElement = ref(null);
const scannerActive = ref(false);

// Options de filtrage
const statusOptions = [
  { id: 'healthy', label: 'Vivant / En forme', color: 'bg-emerald-500' },
  { id: 'sick', label: 'Malade', color: 'bg-amber-500' },
  { id: 'dead', label: 'Mort', color: 'bg-rose-500' },
  { id: 'sold', label: 'Vendu', color: 'bg-blue-500' }
];

// Computed
const filteredAnimals = computed(() => {
  return animalStore.animals.filter(a => {
    const matchesSearch = !searchQuery.value || 
      (a.nom || '').toLowerCase().includes(searchQuery.value.toLowerCase()) || 
      (a.tagNumber || '').toLowerCase().includes(searchQuery.value.toLowerCase());
    
    const matchesCampaign = !selectedCampaign.value || 
      (a.campaign?._id || a.campaign) === selectedCampaign.value;
    
    const matchesSpecies = !selectedSpecies.value || 
      (a.espece || '') === selectedSpecies.value;
    
    const matchesStatus = !selectedStatus.value || 
      (a.healthStatus || a.statut) === selectedStatus.value;

    return matchesSearch && matchesCampaign && matchesSpecies && matchesStatus;
  });
});

const uniqueSpecies = computed(() => {
  const species = animalStore.animals.map(a => a.espece).filter(Boolean);
  return [...new Set(species)];
});

// Méthodes
const loadData = async () => {
  try {
    await Promise.all([
      animalStore.fetchAnimals(),
      campaignStore.fetchCampaigns({ limit: 100 })
    ]);
  } catch (err) {
    notifyError("Erreur lors du chargement des données");
  }
};

const openAnimalDetail = async (animal) => {
  selectedAnimal.value = animal;
  loadingPrescriptions.value = true;
  animalPrescriptions.value = [];
  try {
    const res = await getAnimalPrescriptions(animal._id);
    animalPrescriptions.value = res.data?.data || res.data || [];
  } catch (err) {
    console.error("Erreur chargement prescriptions:", err);
  } finally {
    loadingPrescriptions.value = false;
  }
};

const closeDetail = () => {
  selectedAnimal.value = null;
};

const formatDate = (dateStr) => {
  if (!dateStr) return 'Non précisée';
  return new Date(dateStr).toLocaleDateString('fr-FR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });
};

const getStatusBadge = (status) => {
  const option = statusOptions.find(o => o.id === status);
  return option ? option.color : 'bg-slate-400';
};

const getStatusLabel = (status) => {
  const option = statusOptions.find(o => o.id === status);
  return option ? option.label : status || 'Inconnu';
};

const handleAddAnimal = async () => {
  if (campaignStore.campaigns.length === 0) {
    await campaignStore.fetchCampaigns();
  }

  const campaignOptions = Object.fromEntries(
    campaignStore.campaigns
      .filter(c => c.status === 'active')
      .map(c => [c._id, c.name])
  );

  const { value: formValues } = await Swal.fire({
    title: 'Ajouter un animal',
    html: `
      <div class="space-y-4 text-left">
        <label class="block text-[10px] font-black text-slate-400 uppercase mb-1">Campagne(s) Active(s)</label>
        <div class="max-h-32 overflow-y-auto border border-gray-300 rounded p-2">
          ${Object.entries(campaignOptions).map(([id, name]) => `
            <label class="flex items-center mb-2 cursor-pointer hover:bg-gray-50 p-1 rounded">
              <input type="checkbox" value="${id}" class="mr-2" />
              <span class="text-sm">${name}</span>
            </label>
          `).join('')}
        </div>

        <label class="block text-[10px] font-black text-slate-400 uppercase mb-1 mt-4">Identification (Tag)</label>
        <input id="swal-tag" class="swal2-input !w-full !m-0" placeholder="Ex: POULET_001">
        
        <label class="block text-[10px] font-black text-slate-400 uppercase mb-1 mt-4">Nom (Optionnel)</label>
        <input id="swal-name" class="swal2-input !w-full !m-0" placeholder="Ex: Cocorico">
        
        <label class="block text-[10px] font-black text-slate-400 uppercase mb-1 mt-4">Poids Initial (kg)</label>
        <input id="swal-weight" type="number" step="0.1" class="swal2-input !w-full !m-0" placeholder="Ex: 1.5">
      </div>
    `,
    focusConfirm: false,
    showCancelButton: true,
    confirmButtonText: 'Ajouter',
    preConfirm: () => {
      const checkboxes = document.querySelectorAll('input[type="checkbox"]:checked');
      const selectedCampaigns = Array.from(checkboxes).map(cb => cb.value);
      const tag = document.getElementById('swal-tag').value;
      const weight = document.getElementById('swal-weight').value;
      
      if (!selectedCampaigns.length || !tag || !weight) {
        Swal.showValidationMessage('Au moins une campagne, Tag et Poids sont requis');
        return false;
      }
      
      // Créer l'animal pour chaque campagne sélectionnée
      const animals = selectedCampaigns.map(campaignId => {
        const camp = campaignStore.campaigns.find(c => c._id === campaignId);
        return {
          campaign: campaignId,
          tagNumber: tag,
          nom: document.getElementById('swal-name').value || tag,
          weight: Number(weight),
          currentWeight: Number(weight),
          department: camp.department?._id || camp.department,
          espece: camp.categoryId?.name || 'Inconnue',
          growthHistory: [{ date: new Date(), weight: Number(weight) }]
        };
      });
      
      // Retourner le tableau d'animaux à créer
      return animals;
    }
  });

  if (formValues) {
    // Si formValues est un tableau, créer plusieurs animaux
    if (Array.isArray(formValues)) {
      const results = await Promise.all(
        formValues.map(animalData => animalService.create(animalData))
      );
      
      if (results.every(res => res)) {
        notifySuccess(`${formValues.length} animal(aux) ajouté(s) avec succès`);
        loadData();
      } else {
        notifyError("Erreur lors de l'ajout de certains animaux");
      }
    } else {
      // Ancienne logique pour un seul animal
      const res = await animalService.create(formValues);
      if (res) {
        notifySuccess("Animal ajouté avec succès");
        loadData();
      }
    }
  }
};

const handleUpdateStatus = async (animal) => {
  const { value: status } = await Swal.fire({
    title: 'Changer le statut',
    input: 'select',
    inputOptions: Object.fromEntries(statusOptions.map(o => [o.id, o.label])),
    inputValue: animal.healthStatus || animal.statut,
    showCancelButton: true,
    confirmButtonText: 'Mettre à jour'
  });

  if (status) {
    try {
      await animalService.update(animal._id, { healthStatus: status, statut: status });
      notifySuccess("Statut mis à jour");
      selectedAnimal.value.healthStatus = status;
      selectedAnimal.value.statut = status;
      loadData();
    } catch (err) {
      notifyError("Erreur lors de la mise à jour");
    }
  }
};

// Simulation du scan (en attendant une vraie lib comme html5-qrcode)
const handleScanClick = async () => {
  const { value: tagNumber } = await Swal.fire({
    title: 'Scanner un animal',
    input: 'text',
    inputLabel: 'Entrez le numéro de marquage (Tag)',
    inputPlaceholder: 'Ex: POULET_1711488000_1',
    showCancelButton: true,
    confirmButtonText: 'Rechercher',
    cancelButtonText: 'Annuler'
  });

  if (tagNumber) {
    try {
      const animal = await animalService.scan(tagNumber);
      if (animal) {
        openAnimalDetail(animal);
        notifySuccess("Animal trouvé !");
      }
    } catch (err) {
      notifyError("Animal introuvable avec ce code");
    }
  }
};

const printQRCode = (animal) => {
  const printWindow = window.open('', '_blank');
  printWindow.document.write(`
    <html>
      <head>
        <title>Impression QR Code - ${animal.tagNumber}</title>
        <style>
          body { font-family: sans-serif; display: flex; flex-direction: column; align-items: center; justify-content: center; height: 100vh; margin: 0; }
          .card { border: 2px solid #000; padding: 20px; text-align: center; border-radius: 10px; }
          img { width: 200px; height: 200px; }
          .tag { font-weight: bold; font-size: 1.2rem; margin-top: 10px; }
          .info { font-size: 0.8rem; color: #666; margin-top: 5px; }
        </style>
      </head>
      <body>
        <div class="card">
          <img src="${animal.qrCode}" alt="QR Code">
          <div class="tag">${animal.tagNumber}</div>
          <div class="info">${animal.nom} • ${animal.espece}</div>
          <div class="info">Campagne: ${animal.campaign?.name || 'N/A'}</div>
        </div>
        <script>
          window.onload = () => { window.print(); window.close(); };
        <\/script>
      </body>
    </html>
  `);
  printWindow.document.close();
};

onMounted(loadData);
</script>

<template>
  <div class="min-h-screen bg-slate-50 p-4 md:p-8">
    <div class="max-w-7xl mx-auto space-y-8">
      
      <!-- En-tête -->
      <header class="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 class="text-3xl font-black text-slate-900 tracking-tight uppercase">Registre des Animaux</h1>
          <p class="text-slate-500 font-medium">Gestion individuelle et traçabilité par QR Code</p>
        </div>
        <div class="flex gap-3 w-full md:w-auto">
          <button v-if="['admin', 'manager', 'agent'].includes(userRole)" @click="handleAddAnimal" class="flex-1 md:flex-none px-6 py-3 bg-blue-600 text-white rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-blue-700 transition-all shadow-xl shadow-blue-200 flex items-center justify-center gap-2">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"></path>
            </svg>
            AJOUTER ANIMAL
          </button>
          <button @click="handleScanClick" class="flex-1 md:flex-none px-6 py-3 bg-slate-900 text-white rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-black transition-all shadow-xl shadow-slate-200 flex items-center justify-center gap-2">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z"></path>
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 13a3 3 0 11-6 0 3 3 0 016 0z"></path>
            </svg>
            SCANNER QR CODE
          </button>
        </div>
      </header>

      <!-- Barre de Filtres -->
      <section class="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-6">
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div class="space-y-2">
            <label class="text-[10px] font-black text-slate-400 uppercase tracking-widest">Recherche</label>
            <input v-model="searchQuery" type="text" placeholder="Nom ou Tag..." class="w-full p-3 bg-slate-50 border border-slate-100 rounded-xl outline-none focus:ring-2 focus:ring-blue-600 font-bold text-sm">
          </div>
          
          <div class="space-y-2">
            <label class="text-[10px] font-black text-slate-400 uppercase tracking-widest">Campagne</label>
            <select v-model="selectedCampaign" class="w-full p-3 bg-slate-50 border border-slate-100 rounded-xl outline-none focus:ring-2 focus:ring-blue-600 font-bold text-sm">
              <option value="">Toutes les campagnes</option>
              <option v-for="c in campaignStore.campaigns" :key="c._id" :value="c._id">{{ c.name }}</option>
            </select>
          </div>

          <div class="space-y-2">
            <label class="text-[10px] font-black text-slate-400 uppercase tracking-widest">Espèce</label>
            <select v-model="selectedSpecies" class="w-full p-3 bg-slate-50 border border-slate-100 rounded-xl outline-none focus:ring-2 focus:ring-blue-600 font-bold text-sm">
              <option value="">Toutes les espèces</option>
              <option v-for="s in uniqueSpecies" :key="s" :value="s">{{ s }}</option>
            </select>
          </div>

          <div class="space-y-2">
            <label class="text-[10px] font-black text-slate-400 uppercase tracking-widest">Statut Santé</label>
            <select v-model="selectedStatus" class="w-full p-3 bg-slate-50 border border-slate-100 rounded-xl outline-none focus:ring-2 focus:ring-blue-600 font-bold text-sm">
              <option value="">Tous les statuts</option>
              <option v-for="opt in statusOptions" :key="opt.id" :value="opt.id">{{ opt.label }}</option>
            </select>
          </div>
        </div>
      </section>

      <!-- Liste des Animaux -->
      <section v-if="animalStore.loading" class="flex flex-col items-center justify-center py-24 space-y-4">
        <div class="animate-spin rounded-full h-12 w-12 border-4 border-blue-600 border-t-transparent"></div>
        <p class="text-slate-500 font-bold uppercase tracking-widest text-xs">Chargement du registre...</p>
      </section>

      <section v-else-if="filteredAnimals.length > 0" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div v-for="animal in filteredAnimals" :key="animal._id" @click="openAnimalDetail(animal)"
          class="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm hover:shadow-xl hover:border-blue-200 transition-all cursor-pointer group">
          <div class="flex justify-between items-start mb-4">
            <span class="px-3 py-1 bg-slate-100 text-slate-600 rounded-full text-[10px] font-black uppercase tracking-tighter">
              {{ animal.tagNumber }}
            </span>
            <div :class="['w-3 h-3 rounded-full shadow-sm', getStatusBadge(animal.healthStatus || animal.statut)]"></div>
          </div>
          
          <div class="aspect-square bg-slate-50 rounded-2xl mb-4 p-4 flex items-center justify-center relative overflow-hidden">
            <img :src="animal.qrCode" alt="QR Code" class="w-full h-full object-contain group-hover:scale-110 transition-transform duration-500">
            <div class="absolute inset-0 bg-blue-600/0 group-hover:bg-blue-600/10 transition-colors"></div>
          </div>

          <div class="space-y-1">
            <h3 class="font-black text-slate-800 truncate uppercase tracking-tight">{{ animal.nom || animal.espece }}</h3>
            <p class="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{{ animal.espece }} • {{ animal.campaign?.name || 'Sans campagne' }}</p>
          </div>

          <div class="mt-4 pt-4 border-t border-slate-50 flex justify-between items-center">
            <span class="text-xs font-black text-slate-700">{{ animal.weight || animal.currentWeight || '?' }} kg</span>
            <span class="text-[10px] font-black text-blue-600 uppercase">Voir fiche →</span>
          </div>
        </div>
      </section>

      <section v-else class="text-center py-24 bg-white rounded-3xl border-2 border-dashed border-slate-200">
        <div class="text-6xl mb-4">🔎</div>
        <h3 class="text-xl font-black text-slate-800">Aucun animal trouvé</h3>
        <p class="text-slate-500 font-medium">Modifiez vos filtres ou scannez un QR code pour commencer.</p>
      </section>

      <!-- Modal Fiche Individuelle -->
      <div v-if="selectedAnimal" class="fixed inset-0 bg-slate-900/60 backdrop-blur-md z-50 flex items-center justify-center p-4">
        <div class="bg-white rounded-[40px] shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-hidden flex flex-col animate-in fade-in zoom-in duration-300">
          
          <!-- Header Modal -->
          <div class="p-8 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
            <div class="flex items-center gap-4">
              <div class="p-4 bg-white rounded-2xl shadow-sm border border-slate-100">
                <img :src="selectedAnimal.qrCode" alt="QR" class="w-12 h-12">
              </div>
              <div>
                <h2 class="text-2xl font-black text-slate-900 tracking-tight uppercase">{{ selectedAnimal.nom }}</h2>
                <p class="text-xs font-bold text-slate-400 tracking-widest uppercase">{{ selectedAnimal.tagNumber }}</p>
              </div>
            </div>
            <button @click="closeDetail" class="w-10 h-10 flex items-center justify-center bg-white rounded-full text-slate-400 hover:text-slate-900 shadow-sm border border-slate-100 transition-colors">✕</button>
          </div>

          <!-- Corps Modal -->
          <div class="p-8 overflow-y-auto space-y-8 flex-1 custom-scrollbar">
            
            <!-- KPIs Rapides -->
            <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div @click="['admin', 'manager', 'veterinaire', 'agent'].includes(userRole) && handleUpdateStatus(selectedAnimal)" 
                class="p-4 bg-slate-50 rounded-3xl border border-slate-100 text-center space-y-1 cursor-pointer hover:bg-slate-100 transition-colors">
                <span class="text-[10px] font-black text-slate-400 uppercase tracking-widest">Statut</span>
                <p :class="['text-xs font-black uppercase', selectedAnimal.healthStatus === 'healthy' ? 'text-emerald-600' : 'text-rose-600']">
                  {{ getStatusLabel(selectedAnimal.healthStatus || selectedAnimal.statut) }}
                </p>
                <span v-if="['admin', 'manager', 'veterinaire', 'agent'].includes(userRole)" class="text-[8px] font-black text-blue-500 uppercase">Modifier ✎</span>
              </div>
              <div class="p-4 bg-slate-50 rounded-3xl border border-slate-100 text-center space-y-1">
                <span class="text-[10px] font-black text-slate-400 uppercase tracking-widest">Poids Actuel</span>
                <p class="text-sm font-black text-slate-800">{{ selectedAnimal.weight || selectedAnimal.currentWeight || 'N/A' }} kg</p>
              </div>
              <div class="p-4 bg-slate-50 rounded-3xl border border-slate-100 text-center space-y-1">
                <span class="text-[10px] font-black text-slate-400 uppercase tracking-widest">Âge</span>
                <p class="text-sm font-black text-slate-800">~{{ selectedAnimal.age || '?' }} jrs</p>
              </div>
              <div class="p-4 bg-slate-50 rounded-3xl border border-slate-100 text-center space-y-1">
                <span class="text-[10px] font-black text-slate-400 uppercase tracking-widest">Secteur</span>
                <p class="text-sm font-black text-slate-800">{{ selectedAnimal.department?.name || 'Inconnu' }}</p>
              </div>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-8">
              <!-- Historique de Croissance -->
              <div class="space-y-4">
                <h3 class="text-xs font-black text-slate-900 uppercase tracking-widest flex items-center gap-2">
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"></path>
                  </svg>
                  Historique de poids
                </h3>
                <div v-if="selectedAnimal.growthHistory?.length > 0" class="space-y-2 max-h-48 overflow-y-auto pr-2 custom-scrollbar">
                  <div v-for="log in selectedAnimal.growthHistory" :key="log._id" class="flex justify-between items-center p-3 bg-slate-50 rounded-xl border border-slate-100">
                    <span class="text-[10px] font-bold text-slate-500 uppercase">{{ formatDate(log.date) }}</span>
                    <span class="text-xs font-black text-slate-800">{{ log.weight }} kg</span>
                  </div>
                </div>
                <p v-else class="text-xs font-bold text-slate-300 italic">Aucune pesée enregistrée.</p>
              </div>

              <!-- Informations Campagne -->
              <div class="space-y-4">
                <h3 class="text-xs font-black text-slate-900 uppercase tracking-widest flex items-center gap-2">
                  🏗️ Campagne parente
                </h3>
                <div class="p-5 bg-blue-50 rounded-3xl border border-blue-100 space-y-3">
                  <p class="text-sm font-black text-blue-900 uppercase">{{ selectedAnimal.campaign?.name || 'N/A' }}</p>
                  <div class="flex justify-between text-[10px] font-bold text-blue-600/70 uppercase">
                    <span>Début: {{ formatDate(selectedAnimal.campaign?.startDate) }}</span>
                    <span>Statut: {{ selectedAnimal.campaign?.status }}</span>
                  </div>
                </div>
              </div>
            </div>

            <!-- Prescriptions Médicales -->
            <div class="space-y-4">
              <h3 class="text-xs font-black text-slate-900 uppercase tracking-widest flex items-center gap-2">
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"></path>
                </svg>
                Dossier Médical & Prescriptions
              </h3>
              <div v-if="loadingPrescriptions" class="flex justify-center py-4">
                <div class="animate-spin rounded-full h-6 w-6 border-2 border-blue-600 border-t-transparent"></div>
              </div>
              <div v-else-if="animalPrescriptions.length > 0" class="space-y-3">
                <div v-for="p in animalPrescriptions" :key="p._id" class="p-4 bg-rose-50 rounded-2xl border border-rose-100">
                  <div class="flex justify-between items-start mb-2">
                    <p class="text-xs font-black text-rose-900 uppercase">{{ p.diagnosis }}</p>
                    <span class="text-[10px] font-bold text-rose-600 uppercase">{{ formatDate(p.prescriptionDate) }}</span>
                  </div>
                  <div class="flex flex-wrap gap-2">
                    <span v-for="prod in p.prescribedProducts" :key="prod._id" class="px-2 py-0.5 bg-white border border-rose-200 rounded-lg text-[10px] font-bold text-rose-700">
                      {{ prod.product?.name || 'Produit' }} ({{ prod.dosage?.amount }}{{ prod.dosage?.unit }})
                    </span>
                  </div>
                </div>
              </div>
              <p v-else class="text-xs font-bold text-slate-300 italic">Aucune prescription enregistrée.</p>
            </div>

            <!-- Boutons d'action Fiche -->
            <div class="flex gap-3 pt-4">
              <button @click="printQRCode(selectedAnimal)" class="flex-1 py-4 bg-slate-100 text-slate-700 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-slate-200 transition-all flex items-center justify-center gap-2">
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z"></path>
                </svg>
                Imprimer QR Code
              </button>
              <button @click="router.push(`/campaigns/${selectedAnimal.campaign?._id}`)" class="flex-1 py-4 bg-blue-600 text-white rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-blue-700 transition-all flex items-center justify-center gap-2 shadow-lg shadow-blue-100">
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path>
                </svg>
                Voir Campagne
              </button>
            </div>

          </div>
        </div>
      </div>

    </div>
  </div>
</template>

<style scoped>
.custom-scrollbar::-webkit-scrollbar { width: 4px; }
.custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
.custom-scrollbar::-webkit-scrollbar-thumb { background: #e2e8f0; border-radius: 10px; }

.animate-in {
  animation: fadeIn 0.4s ease-out;
}
@keyframes fadeIn {
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: translateY(0); }
}
</style>
