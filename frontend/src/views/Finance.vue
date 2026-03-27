<script setup>
import { ref, onMounted, computed } from 'vue';
import { useReport } from '@/stores/useReport.js';
import { useCampaignStore } from '@/stores/campaign.store.js';
import { notifySuccess, notifyError, confirmAction } from '@/utils/notifications.js';
import TransactionTable from '@/components/reports/TransactionTable.vue';
import TransactionForm from '@/components/reports/TransactionForm.vue';
import Swal from 'sweetalert2';

const reportStore = useReport();
const campaignStore = useCampaignStore();
const activeTab = ref('all');
const showForm = ref(false);
const editingTransaction = ref(null);

const loadData = async () => {
  try {
    await Promise.all([
      reportStore.fetchTransactions(),
      campaignStore.fetchCampaigns()
    ]);
  } catch (err) {
    notifyError("Erreur lors du chargement des transactions");
  }
};

const filteredTransactions = computed(() => {
  if (activeTab.value === 'all') return reportStore.transactions;
  return reportStore.transactions.filter(t => t.status === activeTab.value);
});

const handleApprove = async (id) => {
  const confirmed = await confirmAction("Voulez-vous approuver cette transaction ?");
  if (confirmed) {
    try {
      await reportStore.updateTransaction(id, { status: 'approved' });
      notifySuccess("Transaction approuvée");
      loadData();
    } catch (err) {
      notifyError("Erreur lors de l'approbation");
    }
  }
};

const handleReject = async (id) => {
  const { value: reason } = await Swal.fire({
    title: 'Rejeter la transaction',
    input: 'text',
    inputLabel: 'Motif du rejet',
    inputPlaceholder: 'Entrez le motif...',
    showCancelButton: true,
    confirmButtonText: 'Rejeter',
    confirmButtonColor: '#d33',
    preConfirm: (value) => {
      if (!value) {
        Swal.showValidationMessage('Le motif est requis');
      }
      return value;
    }
  });

  if (reason) {
    try {
      await reportStore.updateTransaction(id, { status: 'rejected', notes: reason });
      notifySuccess("Transaction rejetée");
      loadData();
    } catch (err) {
      notifyError("Erreur lors du rejet");
    }
  }
};

const handleEdit = (transaction) => {
  editingTransaction.value = transaction;
  showForm.value = true;
};

const handleSuccess = () => {
  showForm.value = false;
  editingTransaction.value = null;
  loadData();
};

onMounted(loadData);
</script>

<template>
  <div class="p-8 space-y-8 bg-gray-50 min-h-screen">
    <div class="flex justify-between items-center">
      <div>
        <h1 class="text-3xl font-black text-gray-900">Gestion des Transactions</h1>
        <p class="text-gray-500 font-medium">Suivi financier et validation comptable</p>
      </div>
      <button @click="showForm = true" class="px-6 py-3 bg-green-600 text-white rounded-xl font-bold hover:bg-green-700 transition-all shadow-lg shadow-green-100 flex items-center gap-2">
        <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fill-rule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clip-rule="evenodd" /></svg>
        Nouvelle Transaction
      </button>
    </div>

    <!-- Tabs -->
    <div class="flex gap-2 p-1 bg-gray-200/50 rounded-xl w-fit">
      <button @click="activeTab = 'all'" :class="activeTab === 'all' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'" class="px-6 py-2 rounded-lg font-bold text-sm transition-all">Toutes</button>
      <button @click="activeTab = 'pending'" :class="activeTab === 'pending' ? 'bg-white text-amber-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'" class="px-6 py-2 rounded-lg font-bold text-sm transition-all">En attente</button>
      <button @click="activeTab = 'approved'" :class="activeTab === 'approved' ? 'bg-white text-green-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'" class="px-6 py-2 rounded-lg font-bold text-sm transition-all">Validées</button>
      <button @click="activeTab = 'rejected'" :class="activeTab === 'rejected' ? 'bg-white text-red-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'" class="px-6 py-2 rounded-lg font-bold text-sm transition-all">Rejetées</button>
    </div>

    <!-- Content -->
    <div class="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
      <div v-if="reportStore.loading" class="p-20 text-center">
        <div class="animate-spin h-10 w-10 border-4 border-green-500 border-t-transparent rounded-full mx-auto mb-4"></div>
        <p class="text-gray-500 font-bold">Chargement des transactions...</p>
      </div>
      <div v-else-if="filteredTransactions.length === 0" class="p-20 text-center text-gray-400 font-medium">
        Aucune transaction trouvée pour ce statut.
      </div>
      <div v-else>
        <TransactionTable 
          :transactions="filteredTransactions" 
          @edit="handleEdit" 
          @approve="handleApprove" 
          @reject="handleReject"
          show-actions
        />
      </div>
    </div>

    <!-- Form Modal -->
    <div v-if="showForm" class="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div class="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto p-8 shadow-2xl">
        <div class="flex justify-between items-center mb-6">
          <h2 class="text-2xl font-black text-gray-800">{{ editingTransaction ? 'Modifier la transaction' : 'Nouvelle Transaction' }}</h2>
          <button @click="showForm = false" class="p-2 hover:bg-gray-100 rounded-full transition-colors text-gray-400">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        </div>
        <TransactionForm :transaction="editingTransaction" @success="handleSuccess" @cancel="showForm = false" />
      </div>
    </div>
  </div>
</template>
