<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { logout, login, isAuthenticated, getUsername } from '@/services/keycloackService'

const router = useRouter()
const authenticated = ref(false)
const username = ref('')

onMounted(() => {
  authenticated.value = isAuthenticated()
  if (authenticated.value) {
    username.value = getUsername()
  }
})

const handleLogout = () => {
  logout()
}

const handleLogin = () => {
  login()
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
          <button @click="handleLogin"
            style="background-color: #28a745; color: white; padding: 8px 16px; border: none; border-radius: 4px; cursor: pointer;">
            Iniciar Sesión
          </button>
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
