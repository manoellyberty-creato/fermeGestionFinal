<script setup>
import { ref, onMounted, computed } from 'vue';
import { useCampaignStore } from '@/stores/campaign.store.js';
import { useReport } from '@/stores/useReport.js';
import { notifyError } from '@/utils/notifications.js';

const campaignStore = useCampaignStore();
const reportStore = useReport();
const loading = ref(true);

const loadData = async () => {
  loading.value = true;
  try {
    await Promise.all([
      campaignStore.fetchCampaigns(),
      reportStore.fetchTransactions()
    ]);
  } catch (err) {
    notifyError("Erreur lors du chargement des budgets");
  } finally {
    loading.value = false;
  }
};

const budgetData = computed(() => {
  return campaignStore.campaigns.map(camp => {
    const campaignTransactions = reportStore.transactions.filter(t => 
      (t.campaign?._id || t.campaign) === camp._id && t.type === 'expense' && t.status === 'approved'
    );
    
    const spent = campaignTransactions.reduce((sum, t) => sum + t.amount, 0);
    const budget = camp.budget || 0;
    const progress = budget > 0 ? (spent / budget) * 100 : 0;
    
    // Breakdown by category
    const breakdown = campaignTransactions.reduce((acc, t) => {
      const cat = t.category || 'Autres';
      acc[cat] = (acc[cat] || 0) + t.amount;
      return acc;
    }, {});

    return {
      ...camp,
      spent,
      progress: Math.min(progress, 100),
      isOverBudget: spent > budget,
      breakdown: Object.entries(breakdown).map(([name, value]) => ({ name, value }))
    };
  });
});

const formatCurrency = (val) => {
  return new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'XOF', minimumFractionDigits: 0 }).format(val);
};

onMounted(loadData);
</script>

<template>
  <div class="p-8 space-y-8 bg-gray-50 min-h-screen">
    <div>
      <h1 class="text-3xl font-black text-gray-900">Suivi Budgétaire</h1>
      <p class="text-gray-500 font-medium">Consommation des budgets en temps réel par campagne</p>
    </div>

    <div v-if="loading" class="p-20 text-center">
      <div class="animate-spin h-10 w-10 border-4 border-green-500 border-t-transparent rounded-full mx-auto mb-4"></div>
      <p class="text-gray-500 font-bold">Analyse des budgets...</p>
    </div>

    <div v-else-if="budgetData.length === 0" class="p-20 text-center text-gray-400 font-medium">
      Aucune campagne enregistrée.
    </div>

    <div v-else class="grid grid-cols-1 lg:grid-cols-2 gap-8">
      <div v-for="camp in budgetData" :key="camp._id" class="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 space-y-6">
        <div class="flex justify-between items-start">
          <div>
            <h3 class="text-xl font-black text-gray-800">{{ camp.name }}</h3>
            <p class="text-xs font-bold text-gray-400 uppercase tracking-widest">{{ camp.department?.name || 'Département' }}</p>
          </div>
          <span :class="camp.isOverBudget ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'" class="px-3 py-1 rounded-full text-[10px] font-black uppercase">
            {{ camp.isOverBudget ? 'Dépassement' : 'Sous contrôle' }}
          </span>
        </div>

        <!-- Progress Bar -->
        <div class="space-y-2">
          <div class="flex justify-between text-sm font-bold">
            <span class="text-gray-500">Consommation</span>
            <span :class="camp.isOverBudget ? 'text-red-600' : 'text-gray-800'">{{ camp.progress.toFixed(1) }}%</span>
          </div>
          <div class="w-full bg-gray-100 h-3 rounded-full overflow-hidden">
            <div 
              :class="camp.isOverBudget ? 'bg-red-500' : 'bg-green-500'" 
              class="h-full transition-all duration-1000" 
              :style="{ width: `${camp.progress}%` }"
            ></div>
          </div>
          <div class="flex justify-between text-[10px] font-black uppercase tracking-wider">
            <span class="text-gray-400">Dépensé: {{ formatCurrency(camp.spent) }}</span>
            <span class="text-gray-400">Budget: {{ formatCurrency(camp.budget) }}</span>
          </div>
        </div>

        <!-- Breakdown -->
        <div class="pt-4 border-t border-gray-50">
          <p class="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-4">Décomposition des coûts</p>
          <div class="space-y-3">
            <div v-for="item in camp.breakdown" :key="item.name" class="flex items-center justify-between">
              <div class="flex items-center gap-2">
                <div class="w-2 h-2 rounded-full bg-gray-300"></div>
                <span class="text-sm font-medium text-gray-600">{{ item.name }}</span>
              </div>
              <span class="text-sm font-bold text-gray-800">{{ formatCurrency(item.value) }}</span>
            </div>
            <p v-if="camp.breakdown.length === 0" class="text-sm text-gray-400 italic">Aucune dépense enregistrée.</p>
          </div>
        </div>

        <div class="pt-4 flex gap-3">
          <button @click="$router.push(`/campaigns/${camp._id}`)" class="flex-1 py-2 bg-gray-50 hover:bg-gray-100 text-gray-700 rounded-lg text-sm font-bold transition-colors">
            Détails Campagne
          </button>
          <button @click="$router.push('/finance')" class="flex-1 py-2 bg-gray-50 hover:bg-gray-100 text-gray-700 rounded-lg text-sm font-bold transition-colors">
            Voir Transactions
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
