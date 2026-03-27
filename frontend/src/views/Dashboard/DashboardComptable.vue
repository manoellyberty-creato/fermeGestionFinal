<script setup>
import DashboardAdmin from './DashboardAdmin.vue'
import { ref, computed, onMounted } from 'vue'
import { useComptableDashboard } from '../../stores/useComptableDashboard'
import { notifyWarning } from '../../utils/notifications'
import TransactionApprovalCard from '../../components/comptable/TransactionApprovalCard.vue'
import FinancialMetricCard from '../../components/comptable/FinancialMetricCard.vue'
import AuditTrailItem from '../../components/comptable/AuditTrailItem.vue'
import BudgetVarianceCard from '../../components/comptable/BudgetVarianceCard.vue'
import LineChart from '../../components/dashboard/LineChart.vue'
import BarChart from '../../components/dashboard/BarChart.vue'

import { useCampaigns } from '../../stores/useCampaigns'
import { notifyError, notifySuccess } from '../../utils/notifications'

const dashboardStore = useComptableDashboard()
const campaignStore = useCampaigns()

// State
const selectedCampaignId = ref('')
const activeTab = ref('approvals')
const selectedTransactionStatus = ref('Toutes')
const dateRange = ref({
  startDate: new Date(new Date().setMonth(new Date().getMonth() - 1)).toISOString().split('T')[0],
  endDate: new Date().toISOString().split('T')[0]
})
const selectedCampaign = ref(null)

// Computed
const availableCampaigns = computed(() => campaignStore.campaigns)

// Tab definitions
const tabs = [
  { id: 'approvals', label: ' Approbations' },
  { id: 'transactions', label: ' Transactions' },
  { id: 'reports', label: ' Rapports' },
  { id: 'budget', label: ' Budget' },
  { id: 'audit', label: ' Audit' }
]

// Computed
const hasDateRange = computed(() => dateRange.value.startDate && dateRange.value.endDate)

const periodLabel = computed(() => {
  if (hasDateRange.value) {
    return `${new Date(dateRange.value.startDate).toLocaleDateString('fr-FR')} - ${new Date(dateRange.value.endDate).toLocaleDateString('fr-FR')}`
  }
  return 'N/A'
})

const filteredTransactions = computed(() => {
  const transactions = dashboardStore.transactions
  if (selectedTransactionStatus.value === 'Toutes') return transactions
  if (selectedTransactionStatus.value === 'Approuvées')
    return transactions.filter(t => t.status === 'approved')
  if (selectedTransactionStatus.value === 'Rejetées')
    return transactions.filter(t => t.status === 'rejected')
  return transactions
})

const formatCurrency = (amount) => {
  if (!amount && amount !== 0) return '—'
  return new Intl.NumberFormat('fr-FR', {
    style: 'currency',
    currency: 'XOF',
    minimumFractionDigits: 0
  }).format(amount)
}

// Methods
const handleLoadData = async () => {
  if (!selectedCampaignId.value && !hasDateRange.value) {
    notifyWarning('Veuillez sélectionner une campagne ou une plage de dates')
    return
  }

  const campaignId = selectedCampaignId.value || null
  try {
    await dashboardStore.fetchAll(campaignId, dateRange.value.startDate, dateRange.value.endDate)

    if (selectedCampaignId.value) {
      selectedCampaign.value = availableCampaigns.value.find(c => c._id === selectedCampaignId.value)
    }

    activeTab.value = 'approvals'
  } catch (err) {
    notifyError("Erreur lors du chargement des données")
  }
}

const approveTransaction = async (transaction) => {
  try {
    await dashboardStore.approveTransaction(transaction._id)
    notifySuccess("Transaction approuvée")
    console.log('Transaction approved:', transaction._id)
  } catch (err) {
    notifyError("Erreur lors de l'approbation")
    console.error('Error approving transaction:', err)
  }
}

const showRejectModal = (transaction) => {
  console.log('Show reject modal for:', transaction)
  // TODO: Implement reject modal
}

const showTransactionDetails = (transaction) => {
  console.log('Show transaction details:', transaction)
}

const reconcileBudget = async () => {
  console.log('Reconcile budget for campaign:', selectedCampaignId.value)
  // TODO: Implement reconciliation
}

const exportFinancialReport = async () => {
  try {
    const response = await dashboardStore.exportFinancialReport('pdf')
    // Trigger download
    const url = window.URL.createObjectURL(new Blob([response.data]))
    const link = document.createElement('a')
    link.href = url
    link.setAttribute('download', 'financial-report.pdf')
    document.body.appendChild(link)
    link.click()
  } catch (err) {
    console.error('Error exporting report:', err)
  }
}

const exportAuditReport = async () => {
  try {
    const response = await dashboardStore.exportAuditReport('pdf')
    // Trigger download
    const url = window.URL.createObjectURL(new Blob([response.data]))
    const link = document.createElement('a')
    link.href = url
    link.setAttribute('download', 'audit-report.pdf')
    document.body.appendChild(link)
    link.click()
  } catch (err) {
    console.error('Error exporting audit report:', err)
  }
}

// Fetch available campaigns on mount
onMounted(async () => {
  try {
    // TODO: Fetch campaigns from backend
    availableCampaigns.value = []
  } catch (err) {
    console.error('Error fetching campaigns:', err)
  }
})
</script>

<template>
  <div class="min-h-screen bg-gradient-to-br from-amber-50 to-orange-50 p-4 md:p-8">
    <!-- Header -->
    <div class="mb-8">
      <h1 class="text-4xl font-bold bg-gradient-to-r from-amber-600 to-orange-600 bg-clip-text text-transparent mb-2 flex items-center gap-3">
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" class="w-10 h-10 text-orange-600">
          <path stroke-linecap="round" stroke-linejoin="round" d="M12 6v12m-3-2.818.879.659c1.171.879 3.07.879 4.242 0 1.172-.879 1.172-2.303 0-3.182C13.536 12.219 12.768 12 12 12c-.725 0-1.45-.22-2.003-.659-1.106-.879-1.106-2.303 0-3.182s2.9-.879 4.006 0l.415.33M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
        </svg>
        Dashboard Comptable
      </h1>
      <p class="text-gray-600">Gestion financière, audits et réconciliations</p>
    </div>


    <!-- Date Range & Campaign Selector -->
    <div class="card bg-white rounded-lg shadow-md p-6 mb-6">
      <div class="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
        <div>
          <label class="block text-sm font-semibold text-gray-700 mb-2">Campagne</label>
          <select
            v-model="selectedCampaignId"
            class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
          >
            <option value="">-- Toutes les campagnes --</option>
            <option v-for="campaign in availableCampaigns" :key="campaign._id" :value="campaign._id">
              {{ campaign.name }}
            </option>
          </select>
        </div>
        <div>
          <label class="block text-sm font-semibold text-gray-700 mb-2">Depuis</label>
          <input
            v-model="dateRange.startDate"
            type="date"
            class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
          />
        </div>
        <div>
          <label class="block text-sm font-semibold text-gray-700 mb-2">Jusqu'à</label>
          <input
            v-model="dateRange.endDate"
            type="date"
            class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
          />
        </div>
        <button
          @click="handleLoadData"
          class="w-full sm:w-auto px-6 py-2 bg-orange-600 hover:bg-orange-700 text-white rounded-lg font-medium transition shadow-sm flex items-center justify-center gap-2"
        >
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" class="w-5 h-5">
            <path stroke-linecap="round" stroke-linejoin="round" d="M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 0 1 3 19.875v-6.75ZM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 0 1-1.125-1.125V8.625ZM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 0 1-1.125-1.125V4.125Z" />
          </svg>
          Charger
        </button>
      </div>
    </div>

    <!-- Loading State -->
    <div v-if="dashboardStore.loading" class="text-center py-12">
      <p class="text-gray-600">Chargement des données...</p>
      <div class="mt-4 flex justify-center">
        <div class="w-8 h-8 border-4 border-orange-200 border-t-orange-600 rounded-full animate-spin"></div>
      </div>
    </div>

    <!-- Error State -->
    <div v-else-if="dashboardStore.error" class="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
      <p class="text-red-900 font-semibold flex items-center gap-2">
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" class="w-5 h-5">
          <path stroke-linecap="round" stroke-linejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126ZM12 15.75h.007v.008H12v-.008Z" />
        </svg>
        Erreur
      </p>
      <p class="text-red-700">{{ dashboardStore.error }}</p>
    </div>

    <!-- Pending Approvals Alert -->
    <div v-if="dashboardStore.pendingApprovalsCount > 0" class="bg-yellow-50 border-l-4 border-yellow-500 rounded-lg p-4 mb-6">
      <p class="font-semibold text-yellow-900 mb-2">⏳ {{ dashboardStore.pendingApprovalsCount }} Transaction(s) en attente d'approbation</p>
      <p class="text-sm text-yellow-800">Veuillez examiner et approuver les transactions en cours de de traitement</p>
    </div>

    <!-- KPI Cards -->
    <div v-if="selectedCampaignId || hasDateRange" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
      <!-- Revenue KPI -->
      <FinancialMetricCard
        label="Revenu Total"
        icon='<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" class="w-6 h-6"><path stroke-linecap="round" stroke-linejoin="round" d="M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 0 1 3 19.875v-6.75ZM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 0 1-1.125-1.125V8.625ZM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 0 1-1.125-1.125V4.125Z" /></svg>'
        :value="dashboardStore.totalRevenue"
        type="revenue"
        :period="periodLabel"
        :details="`Transactions: ${dashboardStore.transactionsByStatus.total}`"
      />

      <!-- Expenses KPI -->
      <FinancialMetricCard
        label="Dépenses Totales"
        icon='<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" class="w-6 h-6"><path stroke-linecap="round" stroke-linejoin="round" d="M12 6v12m-3-2.818.879.659c1.171.879 3.07.879 4.242 0 1.172-.879 1.172-2.303 0-3.182C13.536 12.219 12.768 12 12 12c-.725 0-1.45-.22-2.003-.659-1.106-.879-1.106-2.303 0-3.182s2.9-.879 4.006 0l.415.33M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" /></svg>'
        :value="dashboardStore.totalExpenses"
        type="expense"
        :period="periodLabel"
      />
      <FinancialMetricCard
        title="Bénéfice Net"
        icon='<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" class="w-6 h-6"><path stroke-linecap="round" stroke-linejoin="round" d="M2.25 18 9 11.25l4.5 4.5L21.75 7M21.75 7h-6.75M21.75 7v6.75" /></svg>'
        :value="dashboardStore.netProfit"
        type="profit"
        :period="periodLabel"
      />

      <!-- Margin KPI -->
      <FinancialMetricCard
        label="Marge Bénéficiaire"
        icon='<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" class="w-6 h-6"><path stroke-linecap="round" stroke-linejoin="round" d="M2.25 18 9 11.25l4.5 4.5L21.75 7M21.75 7h-6.75M21.75 7v6.75" /></svg>'
        :value="dashboardStore.profitMargin"
        type="margin"
        :period="periodLabel"
        :details="`${dashboardStore.profitMargin}%`"
      />
    </div>

    <!-- Tabs Section -->
    <div v-if="selectedCampaignId || hasDateRange" class="space-y-6">
      <!-- Tab Navigation -->
      <div class="bg-white rounded-lg shadow-md border-b border-gray-200">
        <div class="flex border-b border-gray-200 overflow-x-auto">
          <button
            v-for="tab in tabs"
            :key="tab.id"
            @click="activeTab = tab.id"
            class="px-4 py-3 font-medium transition whitespace-nowrap"
            :class="
              activeTab === tab.id
                ? 'text-orange-600 border-b-2 border-orange-600'
                : 'text-gray-600 hover:text-gray-900'
            "
          >
            {{ tab.label }}
          </button>
        </div>
      </div>

      <!-- Pending Approvals Tab -->
      <div v-if="activeTab === 'approvals'" class="space-y-6">
        <div class="flex justify-between items-center">
          <h2 class="text-xl font-bold text-gray-900">En Attente d'Approbation</h2>
          <span class="px-3 py-1 bg-orange-100 text-orange-900 rounded-full text-sm font-semibold">
            {{ dashboardStore.pendingApprovalsCount }}
          </span>
        </div>

        <div v-if="dashboardStore.pendingApprovals.length === 0" class="text-center py-12 bg-white rounded-lg shadow-md p-6">
          <p class="text-gray-600">Aucune transaction en attente</p>
        </div>

        <div v-else class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <TransactionApprovalCard
            v-for="transaction in dashboardStore.pendingApprovals"
            :key="transaction._id"
            :transaction="transaction"
            @approve="approveTransaction(transaction)"
            @reject="showRejectModal(transaction)"
            @view-details="showTransactionDetails(transaction)"
          />
        </div>
      </div>

      <!-- Transactions Tab -->
      <div v-if="activeTab === 'transactions'" class="space-y-6">
        <div class="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <h2 class="text-xl font-bold text-gray-900">Gestion des Transactions</h2>
          <div class="text-sm text-gray-600 bg-gray-100 px-3 py-1 rounded-full">
            Total: <span class="font-bold text-gray-900">{{ dashboardStore.transactionsByStatus.total }}</span>
          </div>
        </div>

        <!-- Filter/Tabs for Transaction Status -->
        <div class="flex flex-wrap gap-2 justify-center sm:justify-start">
          <button
            class="px-4 py-2 rounded-lg font-medium transition text-sm flex-1 sm:flex-none min-w-[100px]"
            :class="
              selectedTransactionStatus === status
                ? 'bg-orange-600 text-white shadow-md'
                : 'bg-gray-100 text-gray-900 hover:bg-gray-200'
            "
          >
            {{ status }}
          </button>
        </div>

        <div v-if="filteredTransactions.length === 0" class="text-center py-12 bg-white rounded-lg shadow-md p-6">
          <p class="text-gray-600">Aucune transaction trouvée</p>
        </div>

        <div v-else class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <TransactionApprovalCard
            v-for="transaction in filteredTransactions"
            :key="transaction._id"
            :transaction="transaction"
            @approve="approveTransaction(transaction)"
            @reject="showRejectModal(transaction)"
            @view-details="showTransactionDetails(transaction)"
          />
        </div>
      </div>

      <!-- Financial Reports Tab -->
      <div v-if="activeTab === 'reports'" class="space-y-6">
        <div class="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <h2 class="text-xl font-bold text-gray-900">Rapports Financiers</h2>
          <button
            @click="exportFinancialReport"
            class="w-full sm:w-auto px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg font-medium transition text-sm flex items-center justify-center gap-2"
          >
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" class="w-4 h-4">
              <path stroke-linecap="round" stroke-linejoin="round" d="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5M16.5 12 12 16.5m0 0L7.5 12m4.5 4.5V3" />
            </svg>
            <span>Exporter PDF</span>
          </button>
        </div>

        <!-- Summary Cards -->
<<<<<<< HEAD
        <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div class="bg-white rounded-lg shadow-md p-6 border-l-4 border-green-500">
            <p class="text-sm text-gray-600 mb-2">Revenu</p>
            <p class="text-3xl font-bold text-green-600">{{ formatCurrency(dashboardStore.totalRevenue) }}</p>
          </div>
          <div class="bg-white rounded-lg shadow-md p-6 border-l-4 border-red-500">
            <p class="text-sm text-gray-600 mb-2">Dépenses</p>
            <p class="text-3xl font-bold text-red-600">{{ formatCurrency(dashboardStore.totalExpenses) }}</p>
          </div>
            <p class="text-sm text-gray-600 mb-2">Bénéfice Net</p>
            <p class="text-2xl md:text-3xl font-bold text-blue-600">{{ formatCurrency(dashboardStore.netProfit) }}</p>
          </div>
        </div>

        <!-- Monthly Trend -->
        <div class="bg-white rounded-lg shadow-md p-4 md:p-6">
          <h3 class="font-semibold text-gray-900 mb-4">Analyse des Flux de Trésorerie</h3>
          <div class="h-64 md:h-80">
            <BarChart 
              :chart-data="dashboardStore.monthlyTrendData" 
              :chart-options="{
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                  x: { stacked: true },
                  y: { stacked: true }
                }
              }"
            />
          </div>
>>>>>>> b6d03d3 (correction)
        </div>
      </div>

      <!-- Budget Analysis Tab -->
      <div v-if="activeTab === 'budget'" class="space-y-6">
        <h2 class="text-xl font-bold text-gray-900">Analyse du Budget</h2>

        <div v-if="dashboardStore.budgetPerformance">
          <BudgetVarianceCard
            :spent="dashboardStore.budgetPerformance.spent"
            :campaign-name="selectedCampaign?.name || 'N/A'"
            @reconcile="reconcileBudget"
          />
        </div>

        <div v-else class="text-center py-12 bg-white rounded-lg shadow-md p-6">
          <p class="text-gray-600">Données de budget non disponibles</p>
        </div>
      </div>

      <!-- Audit Trail Tab -->
      <!-- Audit Trail Tab -->
      <div v-if="activeTab === 'audit'" class="space-y-6">
        <div class="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <h2 class="text-xl font-bold text-gray-900">Piste d'Audit</h2>
          <button
            @click="exportAuditReport"
            class="w-full sm:w-auto px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg font-medium transition text-sm flex items-center justify-center gap-2"
          >
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" class="w-4 h-4">
              <path stroke-linecap="round" stroke-linejoin="round" d="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5M16.5 12 12 16.5m0 0L7.5 12m4.5 4.5V3" />
            </svg>
            <span>Exporter</span>
          </button>
        </div>

        <div v-if="dashboardStore.auditTrail.length === 0" class="text-center py-12 bg-white rounded-lg shadow-md p-6">
          <p class="text-gray-600">Aucune entrée d'audit</p>
        </div>

        <div v-else class="bg-white rounded-lg shadow-md p-4 md:p-6">
          <AuditTrailItem
            v-for="(item, idx) in dashboardStore.auditTrail"
            :key="item._id"
            :item="item"
            :is-last="idx === dashboardStore.auditTrail.length - 1"
          />
        </div>
      </div>
    </div>

    <!-- Empty State -->
    <!-- <div v-else class="text-center py-16 bg-white/50 rounded-lg border border-gray-100 p-8">
      <div class="text-6xl mb-4">📊</div>
      <p class="text-gray-600 text-lg">Sélectionnez une campagne ou une plage de dates pour commencer l'analyse financière</p>
    </div>
  </div> -->
</template>

<style scoped>
::-webkit-scrollbar {
  width: 8px;
}

::-webkit-scrollbar-track {
  background: transparent;
}

::-webkit-scrollbar-thumb {
  background: #cbd5e0;
  border-radius: 4px;
}

::-webkit-scrollbar-thumb:hover {
  background: #a0aec0;
}
</style>