import { createRouter, createWebHistory } from 'vue-router'

// Importations des vues
import Login from '../views/Login.vue'
import DashboardAdmin from '../views/Dashboard/DashboardAdmin.vue'
import DashboardManager from '../views/Dashboard/DashboardManager.vue'
import DashboardGerant from '../views/Dashboard/DashboardGerant.vue'
import DashboardVeto from '../views/Dashboard/DashboardVeto.vue'
import DashboardAgent from '../views/Dashboard/DashboardAgent.vue'
import DashboardComptable from '../views/Dashboard/DashboardComptable.vue'
import Departement from '../views/Departement.vue'
import Campagne from '../views/Campagne.vue'
import CampaignForm from '../components/CampaignForm.vue'
import CampaignEdit from '../components/CampaignEdit.vue'
import CampaignDetail from '../components/CampaignDetail.vue'
import Alert from '../views/Alert.vue'
import Health from '../views/Health.vue'
import Feed from '../views/Feed.vue'
import Users from '../views/Users.vue'
import Reports from '../views/Reports.vue'
import Finance from '../views/Finance.vue'
import Movements from '../views/Movements.vue'
import Budgets from '../views/Budgets.vue'
import Analytics from '../views/Analytics.vue'
import NavBar from '../layouts/NavBar.vue'
import AsideBar from '../layouts/AsideBar.vue'
import AnimalView from '../views/AnimalView.vue'
import AllAnimal from '@/components/AllAnimal.vue'

const routes = [
  // ... (Dashboards stay same)
  {
    path: '/admin-dashboard',
    name: 'Home', 
    component: DashboardAdmin,
    meta: { requiresAuth: true, role: 'admin' } 
  },
  {
    path: '/manager-dashboard',
    name: 'manager', 
    component: DashboardManager,
    meta: { requiresAuth: true, role: 'manager' } 
  },
  {
    path: '/veterinaire-dashboard',
    name: 'veto', 
    component: DashboardVeto,
    meta: { requiresAuth: true, role: 'veterinaire' } 
  },
  {
    path: '/agent-dashboard',
    name: 'agent', 
    component: DashboardAgent,
    meta: { requiresAuth: true, role: 'agent' } 
  },
  {
    path: '/comptable-dashboard',
    name: 'comptable', 
    component: DashboardComptable,
    meta: { requiresAuth: true, role: 'comptable' } 
  },

  // --- Authentification ---
  {
    path: '/',
    name: 'Login',
    component: Login,
    meta: { requiresAuth: false, hideNavigation: true }
  },
  {
    path: '/dashboard',
    redirect: '/admin-dashboard'
  },

  // --- Layout components ---
  {
    path: '/navbar',
    name: 'navbar',
    component: NavBar
  },
  {
    path: '/aside',
    name: 'aside',
    component: AsideBar
  },

  // --- Département / Animal Management ---
  { 
    path: '/departement', 
    name: 'Departements', 
    component: Departement, 
    meta: { requiresAuth: true } 
  },
  { 
    path: '/animals', 
    name: 'Animals', 
    component: AnimalView, 
    meta: { requiresAuth: true } 
  },

  // --- Section Campagnes ---
  { 
    path: '/campaigns', 
    name: 'Campaigns', 
    component: Campagne, 
    meta: { requiresAuth: true } 
  },
  { 
    path: '/campaigns/create', 
    name: 'CampaignCreate', 
    component: CampaignForm, 
    meta: { requiresAuth: true } 
  },
  { 
    path: '/campaigns/edit/:id', 
    name: 'CampaignEdit', 
    component: CampaignEdit, 
    meta: { requiresAuth: true } 
  },
  { 
    path: '/campaigns/:id', 
    name: 'CampaignDetail', 
    component: CampaignDetail, 
    meta: { requiresAuth: true } 
  },
  { 
    path: '/allanimals', 
    name: 'allAnimals', 
    component: AllAnimal, 
    meta: { requiresAuth: true } 
  },

  // --- Autres Modules ---
  { path: '/feed', name: 'Feed', component: Feed, meta: { requiresAuth: true } },
  { path: '/users', name: 'Users', component: Users, meta: { requiresAuth: true } },
  { path: '/reports', name: 'Reports', component: Reports, meta: { requiresAuth: true } },
  { path: '/alerts', name: 'Alerts', component: Alert, meta: { requiresAuth: true } },
  { path: '/health', name: 'Health', component: Health, meta: { requiresAuth: true } },
  { path: '/finance', name: 'finance', component: Finance, meta: { requiresAuth: true } },
  { path: '/analytics', name: 'analytics', component: Analytics, meta: { requiresAuth: true } },
  { path: '/movements', name: 'movements', component: Movements, meta: { requiresAuth: true } },
  { path: '/budgets', name: 'budgets', component: Budgets, meta: { requiresAuth: true } },
  
  // --- 404 ---
  {
    path: '/:pathMatch(.*)*',
    name: 'NotFound',
    component: () => import('@/views/NotFound.vue'),
    meta: { requiresAuth: false, hideNavigation: true }
  }
]


const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
})

// Guards d'authentification et d'autorisation par rôle
// router.beforeEach((to, from, next) => {
//   const token = localStorage.getItem('token')
//   const user = JSON.parse(localStorage.getItem('user') || '{}')

//   // 1. Si la page demande une connexion et que l'user n'est pas loggé
//   if (to.meta.requiresAuth && !token) {
//     return next({ name: 'Login' })
//   }

//   // 2. Si la page demande un rôle précis et que l'user ne l'a pas
//   if (to.meta.role && user.role !== to.meta.role) {
//     // On le redirige vers sa propre page d'accueil selon son rôle réel
//     const homeByRole = {
//       admin: '/admin-dashboard',
//       manager: '/manager-dashboard',
//       veterinaire: '/veto-dashboard',
//       agent: '/agent-dashboard',
//       comptable: '/comptable-dashboard'
//     }
//     return next(homeByRole[user.role] || '/login')
//   }

//   // 3. Si tout est OK ou que la page est publique (comme le 404)
//   next()
// })

export default router