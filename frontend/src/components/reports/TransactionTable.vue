<template>
  <div class="bg-white rounded-lg shadow overflow-hidden">
    <table class="w-full">
      <thead class="bg-gray-50 border-b">
        <tr>
          <th class="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase">Date</th>
          <th class="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase">Description</th>
          <th class="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase">Catégorie</th>
          <th class="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase">Statut</th>
          <th class="px-6 py-3 text-right text-xs font-medium text-gray-700 uppercase">Montant</th>
          <th class="px-6 py-3 text-center text-xs font-medium text-gray-700 uppercase">Actions</th>
        </tr>
      </thead>
      <tbody class="divide-y">
        <tr v-for="transaction in transactions" :key="transaction._id" class="hover:bg-gray-50">
          <td class="px-6 py-4 text-sm text-gray-900">{{ formatDate(transaction.date) }}</td>
          <td class="px-6 py-4 text-sm text-gray-900">
            {{ transaction.description }}
            <div class="text-[10px] text-gray-400 font-bold uppercase">{{ transaction.type === 'income' ? 'Revenu' : 'Dépense' }}</div>
          </td>
          <td class="px-6 py-4 text-sm text-gray-600">{{ transaction.category }}</td>
          <td class="px-6 py-4 text-sm">
            <span
              :class="[
                'px-2 py-1 rounded-full text-[10px] font-black uppercase',
                transaction.status === 'approved' ? 'bg-green-100 text-green-700' : 
                transaction.status === 'rejected' ? 'bg-red-100 text-red-700' : 
                'bg-amber-100 text-amber-700'
              ]"
            >
              {{ transaction.status === 'approved' ? 'Validée' : transaction.status === 'rejected' ? 'Rejetée' : 'En attente' }}
            </span>
          </td>
          <td
            :class="[
              'px-6 py-4 text-sm font-bold text-right',
              transaction.type === 'income' ? 'text-green-600' : 'text-red-600'
            ]"
          >
            {{ transaction.type === 'income' ? '+' : '-' }} {{ formatCurrency(transaction.amount) }}
          </td>
          <td class="px-6 py-4 text-sm text-center">
            <div class="flex gap-2 justify-center">
              <template v-if="showActions && transaction.status === 'pending'">
                <button
                  @click="$emit('approve', transaction._id)"
                  class="p-1.5 bg-green-50 text-green-600 hover:bg-green-100 rounded-lg transition-colors"
                  title="Approuver"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" viewBox="0 0 20 20" fill="currentColor"><path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd" /></svg>
                </button>
                <button
                  @click="$emit('reject', transaction._id)"
                  class="p-1.5 bg-red-50 text-red-600 hover:bg-red-100 rounded-lg transition-colors"
                  title="Rejeter"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" viewBox="0 0 20 20" fill="currentColor"><path fill-rule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clip-rule="evenodd" /></svg>
                </button>
              </template>
              <button
                @click="$emit('edit', transaction)"
                class="p-1.5 bg-blue-50 text-blue-600 hover:bg-blue-100 rounded-lg transition-colors"
                title="Éditer"
              >
                <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" viewBox="0 0 20 20" fill="currentColor"><path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z" /></svg>
              </button>
              <button
                @click="$emit('delete', transaction._id)"
                class="p-1.5 bg-gray-50 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                title="Supprimer"
              >
                <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" viewBox="0 0 20 20" fill="currentColor"><path fill-rule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clip-rule="evenodd" /></svg>
              </button>
            </div>
          </td>
        </tr>
      </tbody>
    </table>

    <!-- Empty State -->
    <div v-if="transactions.length === 0" class="p-12 text-center">
      <p class="text-gray-500">Aucune transaction trouvée</p>
    </div>
  </div>
</template>

<script setup>
defineProps({
  transactions: {
    type: Array,
    default: () => []
  },
  showActions: {
    type: Boolean,
    default: false
  }
})

defineEmits(['edit', 'delete', 'approve', 'reject'])

const formatCurrency = (value) => {
  return new Intl.NumberFormat('fr-FR', {
    style: 'currency',
    currency: 'XOF',
    minimumFractionDigits: 0
  }).format(value)
}

const formatDate = (date) => {
  return new Intl.DateTimeFormat('fr-FR', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  }).format(new Date(date))
}
</script>
