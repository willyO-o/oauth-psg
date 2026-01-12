<template>
  <div class="home-container">
    <div class="hero">
      <h1>Bienvenido a PSG</h1>
      <h2>Contenido público</h2>
      <p>Inicia sesión para acceder a todas las funcionalidades</p>
      
      <div class="login-options">
        <button @click="loginWithKeycloak" class="btn-primary">
          <span class="icon">🔑</span>
          Iniciar sesión con Keycloak
        </button>
        
        <button @click="loginWithQR" class="btn-secondary">
          <span class="icon">📱</span>
          Iniciar sesión con QR
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { useRouter } from 'vue-router'
import { login } from '@/services/keycloakService'

const router = useRouter()

const loginWithKeycloak = () => {
  login()
}

const loginWithQR = () => {
  router.push('/qr-login')
}
</script>

<style scoped>
.home-container {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 20px;
}

.hero {
  text-align: center;
  color: white;
  max-width: 600px;
}

h1 {
  font-size: 48px;
  margin-bottom: 12px;
  font-weight: bold;
}

h2 {
  font-size: 28px;
  margin-bottom: 16px;
  font-weight: 500;
}

p {
  font-size: 18px;
  margin-bottom: 40px;
  opacity: 0.9;
}

.login-options {
  display: flex;
  flex-direction: column;
  gap: 16px;
  max-width: 400px;
  margin: 0 auto;
}

.btn-primary, .btn-secondary {
  padding: 16px 32px;
  border: none;
  border-radius: 8px;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
}

.btn-primary {
  background: white;
  color: #667eea;
}

.btn-primary:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(255, 255, 255, 0.3);
}

.btn-secondary {
  background: rgba(255, 255, 255, 0.2);
  color: white;
  border: 2px solid white;
}

.btn-secondary:hover {
  background: rgba(255, 255, 255, 0.3);
  transform: translateY(-2px);
}

.icon {
  font-size: 20px;
}

@media (max-width: 768px) {
  h1 {
    font-size: 36px;
  }

  h2 {
    font-size: 22px;
  }

  p {
    font-size: 16px;
  }
}
</style>
