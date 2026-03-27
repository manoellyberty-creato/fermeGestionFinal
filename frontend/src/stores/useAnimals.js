import { defineStore } from 'pinia'
import { ref } from 'vue'
import { animalService } from '../services/animal.service'

export const useAnimals = defineStore('animals', () => {
  const animals = ref([])
  const loading = ref(false)
  const error = ref(null)

  const fetchAnimals = async (params = {}) => {
    loading.value = true
    error.value = null
    try {
      const data = await animalService.getAll(params)
      animals.value = Array.isArray(data) ? data : (data.data || [])
    } catch (err) {
      error.value = err.response?.data?.message || 'Erreur lors du chargement des animaux'
    } finally {
      loading.value = false
    }
  }

  return {
    animals,
    loading,
    error,
    fetchAnimals
  }
})
