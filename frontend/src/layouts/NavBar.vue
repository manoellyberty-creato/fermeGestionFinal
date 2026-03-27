<script setup>
import { useRouter } from 'vue-router';

const router = useRouter();
const user = JSON.parse(localStorage.getItem('user') || '{}');

const logout = () => {
  localStorage.clear();
  router.push('/');
};
</script>

<template>
  <header class="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-4 md:px-8 shadow-sm">
    <h2 class="text-gray-500 font-medium hidden md:block">Bienvenue, <span class="text-gray-900 font-bold">{{ user.name }}</span></h2>
    <h2 class="text-gray-900 font-bold md:hidden">{{ user.name }}</h2>
    
    <div class="flex items-center gap-3 md:gap-6">
      <div class="flex flex-col text-right">
        <span class="text-sm font-bold text-gray-800 leading-none">{{ user.role?.toUpperCase() }}</span>
        <span class="text-xs text-green-600">Connecté</span>
      </div>
      
      <button 
        @click="logout"
        class="bg-red-50 text-red-600 px-3 md:px-4 py-2 rounded-lg text-sm font-semibold hover:bg-red-100 transition-colors"
      >
        <span class="hidden md:inline">Déconnexion</span>
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="w-5 h-5 md:hidden">
          <path stroke-linecap="round" stroke-linejoin="round" d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15m3 0 3-3m0 0-3-3m3 3H9" />
        </svg>
      </button>
    </div>
  </header>
</template>