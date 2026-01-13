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
    // Dar un momento para que Keycloak se inicialice si viene de QR login
    if (from.name === 'qr-login' && keycloak.authenticated) {
      console.log('✅ Acceso permitido desde QR login')
      next()
      return
    }
    
    if (keycloak.authenticated) {
      console.log('✅ Usuario autenticado, permitiendo acceso')
      next() // Usuario autenticado, puede pasar
    } else {
      console.log('⚠️ Usuario no autenticado, redirigiendo a login')
      // No está autenticado: redirigir al login de Keycloak
      keycloak.login({ redirectUri: window.location.origin + to.fullPath })
    }
  } else {
    next() // Ruta pública, puede pasar siempre
  }
})

export default router
