<script setup>
import { ref, computed, onMounted } from "vue";
import { useHealth } from "../stores/useHealth";
import HealthProductCard from "../components/health/HealthProductCard.vue";
import HealthProductForm from "../components/health/HealthProductForm.vue";
import PrescriptionCard from "../components/health/PrescriptionCard.vue";
import PrescriptionForm from "../components/health/PrescriptionForm.vue";
import { confirmDelete } from "../utils/notifications";

const healthStore = useHealth();
const activeTab = ref("products");
const showProductForm = ref(false);
const showPrescriptionForm = ref(false);
const editingProduct = ref(null);
const editingPrescription = ref(null);
const searchProductsQuery = ref("");
const filterStatus = ref("");

const filteredPrescriptions = computed(() => {
  return healthStore.prescriptions.filter((p) => {
    if (filterStatus.value && p.status !== filterStatus.value) return false;
    return true;
  });
});

const loadProducts = async () => {
  try {
    if (searchProductsQuery.value) {
      // Implémenter recherche si backend le supporte
    } else {
      await healthStore.fetchProducts();
    }
  } catch (err) {
    console.error("Erreur:", err);
  }
};

const loadPrescriptions = async () => {
  try {
    await healthStore.fetchPrescriptions();
  } catch (err) {
    console.error("Erreur:", err);
  }
};

const handleEditProduct = (product) => {
  editingProduct.value = product;
  showProductForm.value = true;
};

const handleDeleteProduct = async (id) => {
  const confirmed = await confirmDelete("Êtes-vous sûr de vouloir supprimer ce produit ?");
  if (!confirmed) return;
  try {
    await healthStore.deleteProduct(id);
  } catch (err) {
    console.error("Erreur:", err);
  }
};

const handleProductFormSuccess = async () => {
  showProductForm.value = false;
  editingProduct.value = null;
  
  await healthStore.fetchProducts(); 
};
const closeProductForm = () => {
  showProductForm.value = false;
  editingProduct.value = null;
};

const handleEditPrescription = (prescription) => {
  editingPrescription.value = prescription;
  showPrescriptionForm.value = true;
};

const handleDeletePrescription = async (id) => {
  const confirmed = await confirmDelete("Êtes-vous sûr de vouloir supprimer cette prescription ?");
  if (!confirmed) return;
  try {
    await healthStore.deletePrescription(id);
  } catch (err) {
    console.error("Erreur:", err);
  }
};

const handlePrescriptionFormSuccess = () => {
  closePrescriptionForm();
  loadPrescriptions();
};

const closePrescriptionForm = () => {
  showPrescriptionForm.value = false;
  editingPrescription.value = null;
};

onMounted(() => {
  loadProducts();
  loadPrescriptions();
});
</script>

<template>
  <div class="space-y-6">
    <!-- Header -->
    <div>
      <h1 class="text-3xl font-bold text-gray-900">
        Gestion de la Santé Animale
      </h1>
      <p class="text-gray-600 mt-1">
        Produits de santé, prescriptions et suivi vétérinaire
      </p>
    </div>

    <!-- Tabs -->
    <div class="bg-white rounded-lg shadow-md border-b">
      <div class="flex">
        <button
          @click="activeTab = 'products'"
          :class="[
            'px-6 py-3 font-medium text-sm border-b-2 transition-colors',
            activeTab === 'products'
              ? 'border-blue-500 text-blue-600'
              : 'border-transparent text-gray-600 hover:text-gray-900',
          ]"
        >
          Produits ({{ healthStore.productCount }})
        </button>
        <button
          @click="activeTab = 'prescriptions'"
          :class="[
            'px-6 py-3 font-medium text-sm border-b-2 transition-colors',
            activeTab === 'prescriptions'
              ? 'border-blue-500 text-blue-600'
              : 'border-transparent text-gray-600 hover:text-gray-900',
          ]"
        >
          Prescriptions ({{ healthStore.prescriptionCount }})
        </button>
        <button
          @click="activeTab = 'calendar'"
          :class="[
            'px-6 py-3 font-medium text-sm border-b-2 transition-colors',
            activeTab === 'calendar'
              ? 'border-blue-500 text-blue-600'
              : 'border-transparent text-gray-600 hover:text-gray-900',
          ]"
        >
          Calendrier
        </button>
        <button
          @click="activeTab = 'protocols'"
          :class="[
            'px-6 py-3 font-medium text-sm border-b-2 transition-colors',
            activeTab === 'protocols'
              ? 'border-blue-500 text-blue-600'
              : 'border-transparent text-gray-600 hover:text-gray-900',
          ]"
        >
          Protocoles
        </button>
      </div>
    </div>

    <!-- TAB 1: PRODUITS (existing) -->
    <!-- ... -->

    <!-- TAB 3: CALENDRIER -->
    <div v-show="activeTab === 'calendar'" class="space-y-6">
      <div class="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div class="p-6 border-b border-gray-50">
          <h2 class="text-xl font-bold text-gray-800">Vaccinations Planifiées</h2>
        </div>
        <div class="p-6">
          <div v-if="healthStore.prescriptions.length === 0" class="text-center py-10 text-gray-400">
            Aucune vaccination planifiée.
          </div>
          <div v-else class="space-y-4">
            <div v-for="p in healthStore.prescriptions.filter(pr => pr.type === 'vaccine')" :key="p._id" class="flex items-center gap-4 p-4 bg-gray-50 rounded-xl border border-gray-100">
              <div class="w-12 h-12 bg-blue-100 text-blue-600 rounded-lg flex flex-col items-center justify-center font-black">
                <span class="text-[10px] uppercase">{{ new Date(p.date).toLocaleDateString('fr-FR', { month: 'short' }) }}</span>
                <span class="text-lg leading-none">{{ new Date(p.date).getDate() }}</span>
              </div>
              <div class="flex-1">
                <h4 class="font-bold text-gray-800">{{ p.productName || 'Vaccin' }}</h4>
                <p class="text-xs text-gray-500">Campagne: {{ p.campaignName || 'N/A' }} • Animal: {{ p.animalTag || 'N/A' }}</p>
              </div>
              <span :class="p.status === 'completed' ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'" class="px-3 py-1 rounded-full text-[10px] font-black uppercase">
                {{ p.status === 'completed' ? 'Fait' : 'À venir' }}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- TAB 4: PROTOCOLES -->
    <div v-show="activeTab === 'protocols'" class="space-y-6">
      <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
        <!-- Mock Protocols -->
        <div class="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 space-y-4">
          <div class="flex justify-between items-center">
            <h3 class="text-lg font-bold text-gray-800">Protocole Volaille (Poulet de chair)</h3>
            <span class="px-2 py-1 bg-purple-100 text-purple-700 rounded text-[10px] font-black uppercase">Standard</span>
          </div>
          <ul class="space-y-3">
            <li class="flex items-center gap-3 text-sm text-gray-600">
              <div class="w-1.5 h-1.5 rounded-full bg-blue-500"></div>
              <span>Jour 1: Vaccin Marek (Hatchery)</span>
            </li>
            <li class="flex items-center gap-3 text-sm text-gray-600">
              <div class="w-1.5 h-1.5 rounded-full bg-blue-500"></div>
              <span>Jour 7: Vaccin Gumboro (1ère dose)</span>
            </li>
            <li class="flex items-center gap-3 text-sm text-gray-600">
              <div class="w-1.5 h-1.5 rounded-full bg-blue-500"></div>
              <span>Jour 14: Vaccin Newcastle (Lasota)</span>
            </li>
            <li class="flex items-center gap-3 text-sm text-gray-600">
              <div class="w-1.5 h-1.5 rounded-full bg-blue-500"></div>
              <span>Jour 21: Rappel Gumboro</span>
            </li>
          </ul>
        </div>

        <div class="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 space-y-4">
          <div class="flex justify-between items-center">
            <h3 class="text-lg font-bold text-gray-800">Protocole Bétail (Bovins)</h3>
            <span class="px-2 py-1 bg-purple-100 text-purple-700 rounded text-[10px] font-black uppercase">Standard</span>
          </div>
          <ul class="space-y-3">
            <li class="flex items-center gap-3 text-sm text-gray-600">
              <div class="w-1.5 h-1.5 rounded-full bg-blue-500"></div>
              <span>Mois 3: Vaccin Charbon Bactéridien</span>
            </li>
            <li class="flex items-center gap-3 text-sm text-gray-600">
              <div class="w-1.5 h-1.5 rounded-full bg-blue-500"></div>
              <span>Mois 4: Vermifugation semestrielle</span>
            </li>
            <li class="flex items-center gap-3 text-sm text-gray-600">
              <div class="w-1.5 h-1.5 rounded-full bg-blue-500"></div>
              <span>Mois 6: Vaccin Fièvre Aphteuse</span>
            </li>
          </ul>
        </div>
      </div>
    </div>
    <div v-show="activeTab === 'products'" class="space-y-6">
      <!-- Header produits -->
      <div class="flex justify-between items-center">
        <h2 class="text-2xl font-bold">Produits de Santé</h2>
        <button
          @click="showProductForm = true"
          class="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors font-medium"
        >
          + Ajouter un produit
        </button>
      </div>

      <!-- Recherche produits -->
      <div class="bg-white rounded-lg shadow p-4">
        <input
          v-model="searchProductsQuery"
          type="text"
          placeholder="Rechercher un produit..."
          @keyup.enter="loadProducts"
          class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />
      </div>

      <!-- Chargement -->
      <div v-if="healthStore.loading" class="text-center py-12">
        <div
          class="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"
        ></div>
        <p class="mt-2 text-gray-600">Chargement des produits...</p>
      </div>

      <!-- Liste produits -->
      <div
        v-else-if="healthStore.products.length === 0"
        class="bg-white rounded-lg shadow p-12 text-center"
      >
        <p class="text-gray-500">Aucun produit trouvé</p>
      </div>

      <div v-else class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <HealthProductCard
          v-for="product in healthStore.products"
          :key="product._id"
          :product="product"
          @edit="handleEditProduct(product)"
          @delete="handleDeleteProduct(product._id)"
        />
      </div>

      <!-- Modal formulaire produit -->
      <transition name="modal">
        <div
          v-if="showProductForm"
          class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
        >
          <div
            class="bg-white rounded-lg max-w-2xl w-full max-h-96 overflow-y-auto"
          >
            <div
              class="sticky top-0 bg-white border-b p-4 flex justify-between items-center"
            >
              <h2 class="text-xl font-bold">
                {{
                  editingProduct ? "Éditer le produit" : "Ajouter un produit"
                }}
              </h2>
              <button
                @click="closeProductForm"
                class="text-gray-500 hover:text-gray-700"
              >
                ✕
              </button>
            </div>
            <HealthProductForm
              v-if="showProductForm"
              :product="editingProduct"
              @success="handleProductFormSuccess"
              @cancel="closeProductForm"
            />
          </div>
        </div>
      </transition>
    </div>

    <!-- TAB 2: PRESCRIPTIONS -->
    <div v-show="activeTab === 'prescriptions'" class="space-y-6">
      <!-- Header prescriptions -->
      <div class="flex justify-between items-center">
        <h2 class="text-2xl font-bold">Prescriptions</h2>
        <button
          @click="showPrescriptionForm = true"
          class="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors font-medium"
        >
          + Ajouter une prescription
        </button>
      </div>

      <!-- Filtrage prescriptions -->
      <div class="bg-white rounded-lg shadow p-4">
        <select
          v-model="filterStatus"
          class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        >
          <option value="">Tous les statuts</option>
          <option value="active">Actif</option>
          <option value="completed">Terminé</option>
        </select>
      </div>

      <!-- Chargement -->
      <div v-if="healthStore.loading" class="text-center py-12">
        <div
          class="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"
        ></div>
        <p class="mt-2 text-gray-600">Chargement des prescriptions...</p>
      </div>

      <!-- Liste prescriptions -->
      <div
        v-else-if="filteredPrescriptions.length === 0"
        class="bg-white rounded-lg shadow p-12 text-center"
      >
        <p class="text-gray-500">Aucune prescription trouvée</p>
      </div>

      <div v-else class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <PrescriptionCard
          v-for="prescription in filteredPrescriptions"
          :key="prescription._id"
          :prescription="prescription"
          @edit="handleEditPrescription(prescription)"
          @delete="handleDeletePrescription(prescription._id)"
        />
      </div>

      <!-- Modal formulaire prescription -->
      <transition name="modal">
        <div
          v-if="showPrescriptionForm"
          class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
        >
          <div
            class="bg-white rounded-lg max-w-2xl w-full max-h-96 overflow-y-auto"
          >
            <div
              class="sticky top-0 bg-white border-b p-4 flex justify-between items-center"
            >
              <h2 class="text-xl font-bold">
                {{
                  editingPrescription
                    ? "Éditer la prescription"
                    : "Ajouter une prescription"
                }}
              </h2>
              <button
                @click="closePrescriptionForm"
                class="text-gray-500 hover:text-gray-700"
              >
                ✕
              </button>
            </div>
            <div class="p-6">
              <PrescriptionForm
                :prescription="editingPrescription"
                @cancel="closePrescriptionForm"
                @success="handlePrescriptionFormSuccess"
              />
            </div>
          </div>
        </div>
      </transition>
    </div>

    <!-- Message d'erreur global -->
    <div
      v-if="healthStore.error"
      class="bg-red-50 border border-red-200 rounded-lg p-4 text-red-600"
    >
      {{ healthStore.error }}
    </div>
  </div>
</template>

<style scoped>
.modal-enter-active,
.modal-leave-active {
  transition: opacity 0.3s ease;
}
.modal-enter-from,
.modal-leave-to {
  opacity: 0;
}
</style>
