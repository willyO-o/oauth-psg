<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { logout, login, loginWithPopupSimple, isAuthenticated, getUsername } from '@/services/keycloakService'

const router = useRouter()
const authenticated = ref(false)
const username = ref('')
const isLoggingIn = ref(false)
const loginError = ref('')
const usePopupLogin = ref(true) // Cambiar a false para usar redirección tradicional

onMounted(() => {
  authenticated.value = isAuthenticated()
  if (authenticated.value) {
    username.value = getUsername()
  }
})

const handleLogout = () => {
  logout()
}

/**
 * Maneja el login - puede usar popup o redirección según la preferencia
 */
const handleLogin = async () => {
  loginError.value = ''
  
  if (usePopupLogin.value) {
    // Login con ventana emergente
    isLoggingIn.value = true
    try {
      const success = await loginWithPopupSimple()
      if (success) {
        authenticated.value = true
        username.value = getUsername()
      } else {
        loginError.value = 'Autenticación cancelada'
      }
    } catch (error) {
      console.error('Error en login con popup:', error)
      loginError.value = error.message || 'Error al iniciar sesión'
    } finally {
      isLoggingIn.value = false
    }
  } else {
    // Login tradicional con redirección
    login()
  }
}

/**
 * Alterna entre modo popup y redirección
 */
const toggleLoginMode = () => {
  usePopupLogin.value = !usePopupLogin.value
}

const goToDashboard = () => {
  router.push('/dashboard')
}

const goToHome = () => {
  router.push('/')
}

const goToCategories = () => {
  router.push('/categories')
}
</script>

<template>
  <div>
    <header style="padding: 20px; background-color: #f0f0f0; margin-bottom: 20px;">
      <h1>My App with Keycloak</h1>

      <nav style="margin: 10px 0;">
        <button @click="goToHome" style="margin-right: 10px;">Home</button>
        <button @click="goToDashboard" style="margin-right: 10px;">Dashboard</button>
        <button @click="goToCategories" style="margin-right: 10px;">Categorías</button>
      </nav>

      <div style="margin-top: 10px;">
        <template v-if="authenticated">
          <span style="margin-right: 10px;">Bienvenido, {{ username }}</span>
          <button @click="handleLogout"
            style="background-color: #dc3545; color: white; padding: 8px 16px; border: none; border-radius: 4px; cursor: pointer;">
            Cerrar Sesión
          </button>
        </template>
        <template v-else>
          <button 
            @click="handleLogin"
            :disabled="isLoggingIn"
            style="background-color: #28a745; color: white; padding: 8px 16px; border: none; border-radius: 4px; cursor: pointer; margin-right: 10px;">
            {{ isLoggingIn ? 'Iniciando sesión...' : 'Iniciar Sesión' }}
          </button>
          <label style="font-size: 12px; color: #666;">
            <input type="checkbox" v-model="usePopupLogin" style="margin-right: 5px;" />
            Usar ventana emergente
          </label>
          <p v-if="loginError" style="color: #dc3545; font-size: 12px; margin-top: 5px;">
            {{ loginError }}
          </p>
        </template>
      </div>
    </header>

    <main style="padding: 20px;">
      <RouterView />
    </main>
  </div>
</template>

<style scoped>
button {
  cursor: pointer;
}

button:hover {
  opacity: 0.8;
}
</style>
