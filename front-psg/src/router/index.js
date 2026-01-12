import { createRouter, createWebHistory } from 'vue-router'
import keycloak from '@/services/keycloakService'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'home',
      component: () => import('@/views/HomeView.vue')
    },
    {
      path: '/qr-login',
      name: 'qr-login',
      component: () => import('@/views/QRLoginView.vue')
    },
    {
      path: '/dashboard',
      name: 'dashboard',
      component: () => import('@/views/DashboardView.vue'),
      meta: { requiresAuth: true }
    },
    {
      path: '/categories',
      name: 'categories',
      component: () => import('@/views/CategoriesView.vue'),
      meta: { requiresAuth: true }
    }
  ],
})


router.beforeEach((to, from, next) => {
  if (to.meta.requiresAuth) {
    if (keycloak.authenticated) {
      next(); // Usuario autenticado, puede pasar
    } else {
      // No está autenticado: redirigir al login de Keycloak
      keycloak.login({ redirectUri: window.location.origin + to.fullPath });
    }
  } else {
    next(); // Ruta pública, puede pasar siempre
  }

})

export default router
