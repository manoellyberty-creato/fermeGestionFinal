<template>
  <div class="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
    <div class="flex justify-between items-start mb-4">
      <div :class="`p-3 ${iconBg} rounded-2xl ${iconColor}`">
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" class="w-6 h-6">
          <path stroke-linecap="round" stroke-linejoin="round" d="M20.25 7.5l-.625 10.632a2.25 2.25 0 01-2.247 2.118H6.622a2.25 2.25 0 01-2.247-2.118L3.75 7.5M10 11.25h4M3.375 7.5h17.25c.621 0 1.125-.504 1.125-1.125v-1.5c0-.621-.504-1.125-1.125-1.125H3.375c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125z" />
        </svg>
      </div>
      <div class="text-right">
        <p class="text-2xl font-black" :class="valueColor">{{ value }}</p>
        <p class="text-xs text-gray-500 font-bold mt-1">{{ subtitle }}</p>
      </div>
    </div>
    <div>
      <p class="text-sm font-bold text-gray-700 mb-2">{{ title }}</p>
      <div v-if="trend" class="flex items-center gap-1">
        <svg v-if="trend > 0" class="w-4 h-4 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"></path>
        </svg>
        <svg v-else class="w-4 h-4 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 17h8m0 0V9m0 8l-8-8-4 4-6-6"></path>
        </svg>
        <span :class="trend > 0 ? 'text-green-600' : 'text-red-600'" class="text-sm font-medium">
          {{ Math.abs(trend) }}%
        </span>
      </div>
    </div>
  </div>
</template>

<script setup>
defineProps({
  title: {
    type: String,
    required: true
  },
  value: {
    type: [String, Number],
    required: true
  },
  subtitle: {
    type: String,
    default: ''
  },
  variant: {
    type: String,
    default: 'blue',
    validator: (value) => ['blue', 'green', 'purple', 'red', 'yellow', 'orange'].includes(value)
  },
  trend: {
    type: Number,
    default: null
  }
})

const variantClasses = {
  blue: { iconBg: 'bg-blue-50', iconColor: 'text-blue-600', valueColor: 'text-blue-600' },
  green: { iconBg: 'bg-green-50', iconColor: 'text-green-600', valueColor: 'text-green-600' },
  purple: { iconBg: 'bg-purple-50', iconColor: 'text-purple-600', valueColor: 'text-purple-600' },
  red: { iconBg: 'bg-red-50', iconColor: 'text-red-600', valueColor: 'text-red-600' },
  yellow: { iconBg: 'bg-yellow-50', iconColor: 'text-yellow-600', valueColor: 'text-yellow-600' },
  orange: { iconBg: 'bg-orange-50', iconColor: 'text-orange-600', valueColor: 'text-orange-600' }
}

const iconBg = variantClasses[props.variant].iconBg
const iconColor = variantClasses[props.variant].iconColor
const valueColor = variantClasses[props.variant].valueColor
</script>
