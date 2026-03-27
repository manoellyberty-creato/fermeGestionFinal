import { defineStore } from 'pinia'
import * as healthService from '../services/health.service'

export const useHealth = defineStore('health', {
  state: () => ({
    products: [],
    prescriptions: [],
    loading: false,
    error: null,
    currentProduct: null,
    currentPrescription: null,
    statistics: null,
    alerts: []
  }),

  actions: {
    // Products
    async fetchProducts(params) {
      this.loading = true
      try {
        const response = await healthService.getProducts(params)
        this.products = response.data?.data || response.data || []
      } catch (err) {
        this.error = err.response?.data?.message || err.message
        throw err
      } finally {
        this.loading = false
      }
    },

    async createProduct(payload) {
      this.loading = true
      try {
        const response = await healthService.createProduct(payload)
        const newProduct = response.data?.data || response.data
        this.products.unshift(newProduct)
        return newProduct
      } catch (err) {
        this.error = err.response?.data?.message || err.message
        throw err
      } finally {
        this.loading = false
      }
    },

    async updateProduct(id, payload) {
      this.loading = true
      try {
        const response = await healthService.updateProduct(id, payload)
        const updatedProduct = response.data?.data || response.data
        const index = this.products.findIndex(p => p._id === id)
        if (index !== -1) {
          this.products[index] = updatedProduct
        }
        return updatedProduct
      } catch (err) {
        this.error = err.response?.data?.message || err.message
        throw err
      } finally {
        this.loading = false
      }
    },

    async deleteProduct(id) {
      this.loading = true
      try {
        await healthService.deleteProduct(id)
        this.products = this.products.filter(p => p._id !== id)
      } catch (err) {
        this.error = err.response?.data?.message || err.message
        throw err
      } finally {
        this.loading = false
      }
    },

    // Prescriptions
    async fetchPrescriptions(params) {
      this.loading = true
      try {
        const response = await healthService.getPrescriptions(params)
        this.prescriptions = response.data?.data || response.data || []
      } catch (err) {
        this.error = err.response?.data?.message || err.message
        throw err
      } finally {
        this.loading = false
      }
    },

    async createPrescription(payload) {
      this.loading = true
      try {
        const response = await healthService.createPrescription(payload)
        const newPrescription = response.data?.data || response.data
        this.prescriptions.unshift(newPrescription)
        return newPrescription
      } catch (err) {
        this.error = err.response?.data?.message || err.message
        throw err
      } finally {
        this.loading = false
      }
    },

    async updatePrescription(id, payload) {
      this.loading = true
      try {
        const response = await healthService.updatePrescription(id, payload)
        const updatedPrescription = response.data?.data || response.data
        const index = this.prescriptions.findIndex(p => p._id === id)
        if (index !== -1) {
          this.prescriptions[index] = updatedPrescription
        }
        return updatedPrescription
      } catch (err) {
        this.error = err.response?.data?.message || err.message
        throw err
      } finally {
        this.loading = false
      }
    },

    async deletePrescription(id) {
      this.loading = true
      try {
        await healthService.deletePrescription(id)
        this.prescriptions = this.prescriptions.filter(p => p._id !== id)
      } catch (err) {
        this.error = err.response?.data?.message || err.message
        throw err
      } finally {
        this.loading = false
      }
    },

    async updatePrescriptionStatus(id, status) {
      this.loading = true
      try {
        const response = await healthService.updatePrescriptionStatus(id, status)
        const updatedPrescription = response.data?.data || response.data
        const index = this.prescriptions.findIndex(p => p._id === id)
        if (index !== -1) {
          this.prescriptions[index] = updatedPrescription
        }
        return updatedPrescription
      } catch (err) {
        this.error = err.response?.data?.message || err.message
        throw err
      } finally {
        this.loading = false
      }
    },

    async addAdministration(prescriptionId, payload) {
      this.loading = true
      try {
        const response = await healthService.addAdministration(prescriptionId, payload)
        const updatedPrescription = response.data?.data || response.data
        const index = this.prescriptions.findIndex(p => p._id === prescriptionId)
        if (index !== -1) {
          this.prescriptions[index] = updatedPrescription
        }
        return updatedPrescription
      } catch (err) {
        this.error = err.response?.data?.message || err.message
        throw err
      } finally {
        this.loading = false
      }
    },

    // Statistics & Alerts
    async fetchStatistics() {
      this.loading = true
      try {
        const response = await healthService.getHealthStatistics()
        this.statistics = response.data?.data || response.data
      } catch (err) {
        this.error = err.response?.data?.message || err.message
        throw err
      } finally {
        this.loading = false
      }
    },

    async fetchAlerts() {
      this.loading = true
      try {
        const response = await healthService.getHealthAlerts()
        this.alerts = response.data?.data || response.data || []
      } catch (err) {
        this.error = err.response?.data?.message || err.message
        throw err
      } finally {
        this.loading = false
      }
    }
  }
})
