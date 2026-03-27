<script setup>
import { useRouter } from 'vue-router';

const router = useRouter();
const user = JSON.parse(localStorage.getItem('user') || '{}');

// Configuration des menus avec SVGs (Path Heroicons style)
const menuItems = [
  // --- GÉNÉRAL ---
  { 
    name: 'Dashboard', 
    path: `/${user.role}-dashboard`, 
    icon: `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="w-5 h-5">
            <path stroke-linecap="round" stroke-linejoin="round" d="M10.5 6a7.5 7.5 0 1 0 7.5 7.5h-7.5V6Z" />
            <path stroke-linecap="round" stroke-linejoin="round" d="M13.5 10.5H21A7.5 7.5 0 0 0 13.5 3v7.5Z" />
          </svg>`,
    category: 'GÉNÉRAL'
  },
  { 
    name: 'Alertes', 
    path: '/alerts', 
    roles: ['admin', 'manager', 'veterinaire', 'comptable'],
    icon: `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="w-5 h-5">
            <path stroke-linecap="round" stroke-linejoin="round" d="M14.857 17.082a23.848 23.848 0 005.454-1.31A8.967 8.967 0 0118 9.75h-.5V9A6 6 0 006 9v.75H5.25a8.965 8.965 0 00-2.311 6.022c1.566.417 3.592.845 5.454 1.31m5.714 0a24.255 24.255 0 01-5.714 0m5.714 0a3 3 0 11-5.714 0" />
          </svg>`,
    category: 'GÉNÉRAL'
  },
  { 
    name: 'Utilisateurs', 
    path: '/users', 
    roles: ['admin'],
    icon: `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="w-5 h-5">
            <path stroke-linecap="round" stroke-linejoin="round" d="M15.75 6a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0ZM4.501 20.118a7.5 7.5 0 0 1 14.998 0A17.933 17.933 0 0 1 12 21.75c-2.676 0-5.216-.584-7.499-1.632Z" />
          </svg>`,
    category: 'GÉNÉRAL'
  },

  // --- DÉPARTEMENTS ---
  { 
    name: 'Volaille', 
    path: '/departement?department=volaille', 
    roles: ['admin', 'manager'],
    icon: `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="w-5 h-5">
            <path stroke-linecap="round" stroke-linejoin="round" d="M10.05 4.575a1.575 1.575 0 10-3.15 0v3m3.15-3v-1.5a1.575 1.575 0 013.15 0v1.5m-3.15 0l.075 5.925m3.075.025V6.075m0 0a1.575 1.575 0 013.15 0v7.5m0 0a1.575 1.575 0 01-3.15 0V6.075M6.9 7.575a1.575 1.575 0 10-3.15 0v7.5a1.575 1.575 0 003.15 0v-7.5Z" />
          </svg>`,
    category: 'DÉPARTEMENTS'
  },
  { 
    name: 'Bétail', 
    path: '/departement?department=betail', 
    roles: ['admin', 'manager'],
    icon: `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="w-5 h-5">
            <path stroke-linecap="round" stroke-linejoin="round" d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766a4.125 4.125 0 017.533-2.493M15 19.128v-.106a9.371 9.371 0 01-6.374 1.766" />
          </svg>`,
    category: 'DÉPARTEMENTS'
  },
  { 
    name: 'Pisciculture', 
    path: '/departement?department=pisciculture', 
    roles: ['admin', 'manager'],
    icon: `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="w-5 h-5">
            <path stroke-linecap="round" stroke-linejoin="round" d="M12 2.25c-5.385 0-9.75 4.365-9.75 9.75s4.365 9.75 9.75 9.75 9.75-4.365 9.75-9.75S17.385 2.25 12 2.25ZM12 21a8.25 8.25 0 100-16.5 8.25 8.25 0 000 16.5Z" />
          </svg>`,
    category: 'DÉPARTEMENTS'
  },

  // --- OPÉRATIONS ---
  { 
    name: 'Registre Animaux', 
    path: '/animals', 
    roles: ['admin', 'manager', 'agent', 'veterinaire'],
    icon: `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="w-5 h-5">
            <path stroke-linecap="round" stroke-linejoin="round" d="M15.182 15.182a4.5 4.5 0 0 1-6.364 0M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM9.75 9.75c0 .414-.168.75-.375.75s-.375-.336-.375-.75.168-.75.375-.75.375.336.375.75Zm6 0c0 .414-.168.75-.375.75s-.375-.336-.375-.75.168-.75.375-.75.375.336.375.75Z" />
          </svg>`,
    category: 'OPÉRATIONS'
  },
  { 
    name: 'Santé', 
    path: '/health', 
    roles: ['admin', 'manager', 'veterinaire'],
    icon: `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="w-5 h-5">
            <path stroke-linecap="round" stroke-linejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12Z" />
          </svg>`,
    category: 'OPÉRATIONS'
  },
  { 
    name: 'Stocks/Aliments', 
    path: '/feed', 
    roles: ['admin', 'manager', 'agent'],
    icon: `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="w-5 h-5">
            <path stroke-linecap="round" stroke-linejoin="round" d="M20.25 7.5l-.625 10.632a2.25 2.25 0 01-2.247 2.118H6.622a2.25 2.25 0 01-2.247-2.118L3.75 7.5M10 11.25h4M3.375 7.5h17.25c.621 0 1.125-.504 1.125-1.125v-1.5c0-.621-.504-1.125-1.125-1.125H3.375c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125z" />
          </svg>`,
    category: 'OPÉRATIONS'
  },
  { 
    name: 'Mouvements', 
    path: '/movements', 
    roles: ['admin', 'manager', 'agent'],
    icon: `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="w-5 h-5">
            <path stroke-linecap="round" stroke-linejoin="round" d="M7.217 10.907a2.25 2.25 0 100 2.186m0-2.186c.18.324.283.696.283 1.093s-.103.77-.283 1.093m0-2.186l9.566-5.314m-9.566 7.5l9.566 5.314m0 0a2.25 2.25 0 103.935 2.186 2.25 2.25 0 00-3.935-2.186zm0-12.814a2.25 2.25 0 103.933-2.185 2.25 2.25 0 00-3.933 2.185z" />
          </svg>`,
    category: 'OPÉRATIONS'
  },

  // --- FINANCE ---
  { 
    name: 'Transactions', 
    path: '/finance', 
    roles: ['admin', 'manager', 'comptable'],
    icon: `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="w-5 h-5">
            <path stroke-linecap="round" stroke-linejoin="round" d="M2.25 8.625c0-1.036.84-1.875 1.875-1.875h2.25c1.036 0 1.875.84 1.875 1.875v2.25c0 1.036-.84 1.875-1.875 1.875h-2.25A1.875 1.875 0 012.25 10.875v-2.25ZM12 8.625c0-1.036.84-1.875 1.875-1.875h2.25c1.036 0 1.875.84 1.875 1.875v2.25c0 1.036-.84 1.875-1.875 1.875h-2.25A1.875 1.875 0 0112 10.875v-2.25ZM2.25 18.125c0-1.036.84-1.875 1.875-1.875h2.25c1.036 0 1.875.84 1.875 1.875v2.25c0 1.036-.84 1.875-1.875 1.875h-2.25A1.875 1.875 0 012.25 20.375v-2.25ZM12 18.125c0-1.036.84-1.875 1.875-1.875h2.25c1.036 0 1.875.84 1.875 1.875v2.25c0 1.036-.84 1.875-1.875 1.875h-2.25A1.875 1.875 0 0112 20.375v-2.25Z" />
          </svg>`,
    category: 'FINANCE'
  },
  { 
    name: 'Budgets', 
    path: '/budgets', 
    roles: ['admin', 'manager'],
    icon: `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="w-5 h-5">
            <path stroke-linecap="round" stroke-linejoin="round" d="M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 0 1 3 19.875v-6.75ZM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 0 1-1.125-1.125V8.625ZM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 0 1-1.125-1.125V4.125Z" />
          </svg>`,
    category: 'FINANCE'
  },
  { 
    name: 'ROI & Rapports', 
    path: '/reports', 
    roles: ['admin', 'manager', 'comptable'],
    icon: `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="w-5 h-5">
            <path stroke-linecap="round" stroke-linejoin="round" d="M12 6v12m-3-2.818.879.659c1.171.879 3.07.879 4.242 0 1.172-.879 1.172-2.303 0-3.182C13.536 12.219 12.768 12 12 12c-.725 0-1.45-.22-2.003-.659-1.106-.879-1.106-2.303 0-3.182s2.9-.879 4.006 0l.415.33M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
          </svg>`,
    category: 'FINANCE'
  }
];

// Filtrer selon le rôle
const filteredMenu = menuItems.filter(item => !item.roles || item.roles.includes(user.role));

// Grouper les éléments par catégorie
const groupedMenu = filteredMenu.reduce((acc, item) => {
  if (!acc[item.category]) {
    acc[item.category] = [];
  }
  acc[item.category].push(item);
  return acc;
}, {});
</script>

<template>
  <aside class="w-64 bg-green-900 text-white flex flex-col h-screen sticky top-0 shadow-xl">
    <div class="p-6 border-b border-green-800">
      <h1 class="text-xl font-black tracking-widest uppercase">Ferme<span class="text-green-400">CONNECT</span></h1>
    </div>
    
    <nav class="flex-1 mt-6 px-4 space-y-6">
      <div v-for="(items, category) in groupedMenu" :key="category" class="space-y-1">
        <h3 class="text-xs font-bold text-green-400 uppercase tracking-wider px-4 mb-2">
          {{ category }}
        </h3>
        <router-link 
          v-for="item in items" 
          :key="item.path"
          :to="item.path"
          class="flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-green-800 transition-all duration-200 group"
          active-class="bg-green-700 text-white shadow-inner"
        >
          <div v-html="item.icon" class="text-green-400 group-hover:scale-110 transition-transform"></div>
          <span class="text-sm font-medium">{{ item.name }}</span>
        </router-link>
      </div>
    </nav>

    <div class="p-4 bg-green-950/50 m-4 rounded-xl text-center">
      <p class="text-[10px] uppercase tracking-widest text-green-500 font-bold">Session</p>
      <p class="text-xs font-medium truncate">{{ user.name }}</p>
    </div>
  </aside>
</template>