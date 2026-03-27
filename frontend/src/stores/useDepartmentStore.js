import { defineStore } from 'pinia'
import { ref } from 'vue'
import * as departmentService from '@/services/department.service'

export const useDepartmentStore = defineStore('department', () => {
  const departments = ref([])
  const loading = ref(false)
  const error = ref(null)

  const fetchDepartments = async () => {
    loading.value = true
    try {
      const response = await departmentService.getAllWithStats()
      departments.value = response.data.data || response.data || []
    } catch (err) {
      error.value = err.message || 'Erreur lors du chargement des départements'
      console.error('Erreur fetch departments:', err)
    } finally {
      loading.value = false
    }
  }

  return {
    departments,
    loading,
    error,
    fetchDepartments
  }
})
