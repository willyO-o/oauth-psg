<template>
  <div class="qr-login-container">
    <div class="qr-login-card">
      <div v-if="status === 'idle'" class="qr-idle">
        <div class="icon">📱</div>
        <h2>Iniciar Sesión con Código QR</h2>
        <p>Utiliza la aplicación móvil para escanear el código QR y acceder rápidamente</p>
        <button @click="startQRLogin" class="btn-primary">
          <span class="icon">🔍</span>
          Mostrar Código QR
        </button>
        <button @click="$router.push('/')" class="btn-secondary">
          Volver
        </button>
      </div>

      <div v-else-if="status === 'loading'" class="qr-loading">
        <div class="spinner"></div>
        <p>Cargando código QR...</p>
      </div>

      <div v-else-if="status === 'waiting'" class="qr-waiting">
        <div class="qr-header">
          <h2>Escanea el código QR</h2>
          <p>Abre la aplicación móvil y escanea este código</p>
        </div>
        
        <div class="qr-code-wrapper">
          <div class="qr-code" v-html="qrCodeSVG"></div>
          <div class="qr-overlay" v-if="isScanned">
            <div class="checkmark">✓</div>
            <p>¡Código escaneado!</p>
          </div>
        </div>

        <div class="qr-instructions">
          <div class="instruction">
            <span class="step">1</span>
            <p>Abre la app móvil PSG</p>
          </div>
          <div class="instruction">
            <span class="step">2</span>
            <p>Toca "Login Web con QR"</p>
          </div>
          <div class="instruction">
            <span class="step">3</span>
            <p>Escanea este código</p>
          </div>
        </div>

        <div class="qr-timer">
          <div class="timer-bar" :style="{ width: timerPercentage + '%' }"></div>
        </div>
        <p class="timer-text">Expira en {{ remainingTime }} segundos</p>

        <button @click="cancelQRLogin" class="btn-cancel">
          Cancelar
        </button>
      </div>

      <div v-else-if="status === 'success'" class="qr-success">
        <div class="icon success">✓</div>
        <h2>¡Sesión iniciada!</h2>
        <p>Redirigiendo al dashboard...</p>
      </div>

      <div v-else-if="status === 'error'" class="qr-error">
        <div class="icon error">✕</div>
        <h2>Error al iniciar sesión</h2>
        <p>{{ errorMessage }}</p>
        <button @click="startQRLogin" class="btn-primary">
          Intentar de nuevo
        </button>
        <button @click="$router.push('/')" class="btn-secondary">
          Volver
        </button>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import QRCode from 'qrcode'
import { io } from 'socket.io-client'
import axiosInstance from '../services/axiosInstance'
import keycloak from '../services/keycloakService'

export default {
  name: 'QRLoginView',
  setup() {
    const router = useRouter()
    const status = ref('idle') // idle, loading, waiting, success, error
    const qrCodeSVG = ref('')
    const qrId = ref('')
    const isScanned = ref(false)
    const errorMessage = ref('')
    const expirationTime = ref(300) // 5 minutos en segundos
    const remainingTime = ref(300)
    const socket = ref(null)
    let timerInterval = null

    const timerPercentage = computed(() => {
      return (remainingTime.value / expirationTime.value) * 100
    })

    const startQRLogin = async () => {
      try {
        status.value = 'loading'
        
        // Solicitar código QR al backend (sin autenticación)
        const apiUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api'
        const response = await fetch(`${apiUrl}/auth/qr/generate`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
        })
        
        if (!response.ok) {
          throw new Error('Error al generar QR')
        }
        
        const data = await response.json()
        
        if (data && data.qrId) {
          qrId.value = data.qrId
          expirationTime.value = data.expiresIn || 300
          remainingTime.value = expirationTime.value
          
          // Generar código QR visual
          const qrData = JSON.stringify({
            qrId: data.qrId,
            timestamp: Date.now()
          })
          
          qrCodeSVG.value = await QRCode.toString(qrData, {
            type: 'svg',
            width: 300,
            margin: 2,
            color: {
              dark: '#000000',
              light: '#FFFFFF'
            }
          })
          
          status.value = 'waiting'
          
          // Conectar al WebSocket
          connectWebSocket()
          
          // Iniciar temporizador
          startTimer()
        }
      } catch (error) {
        console.error('Error al generar QR:', error)
        errorMessage.value = 'No se pudo generar el código QR. Por favor, intenta nuevamente.'
        status.value = 'error'
      }
    }

    const connectWebSocket = () => {
      const wsUrl = import.meta.env.VITE_WS_URL || 'http://localhost:3000'
      console.log('🔌 Conectando WebSocket a:', wsUrl)
      socket.value = io(wsUrl)
      
      socket.value.on('connect', () => {
        console.log('Conectado al WebSocket')
        socket.value.emit('subscribe-qr', qrId.value)
      })
      
      socket.value.on('qr-scanned', () => {
        console.log('QR escaneado')
        isScanned.value = true
      })
      
      socket.value.on('qr-confirmed', async (data) => {
        console.log('✅ QR confirmado con authCode:', data)
        status.value = 'success'
        
        try {
          // Token Exchange: Intercambiar token del móvil por token del cliente web
          const apiUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api'
          console.log('🔄 Iniciando Token Exchange...')
          
          const response = await fetch(`${apiUrl}/auth/qr/token-exchange`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({ authCode: data.authCode }),
          })

          if (!response.ok) {
            const errorData = await response.json().catch(() => ({}))
            console.error('❌ Error en Token Exchange:', errorData)
            throw new Error('Error al realizar Token Exchange')
          }

          const result = await response.json()
          console.log('✅ Token Exchange exitoso:', { 
            username: result.username, 
            email: result.email,
            hasAccessToken: !!result.accessToken,
            hasRefreshToken: !!result.refreshToken,
            expiresIn: result.expiresIn
          })

          if (!result.accessToken) {
            throw new Error('No se recibió access token del Token Exchange')
          }

          // Inicializar Keycloak con el token del cliente web (intercambiado)
          const keycloakService = await import('../services/keycloakService')
          console.log('🔐 Configurando sesión con token intercambiado...')
          const success = await keycloakService.initWithToken(result.accessToken, result.refreshToken)
          
          if (!success) {
            throw new Error('No se pudo configurar la sesión')
          }

          console.log('✅ Sesión configurada exitosamente')
          console.log('👤 Usuario:', result.username)
          
          // Esperar un momento para asegurar que todo esté sincronizado
          await new Promise(resolve => setTimeout(resolve, 500))
          
          // Redirigir al dashboard
          console.log('🔀 Redirigiendo al dashboard...')
          router.push('/dashboard')
        } catch (error) {
          console.error('❌ Error al procesar Token Exchange:', error)
          errorMessage.value = 'Error al completar el inicio de sesión: ' + error.message
          status.value = 'error'
        }
      })
      
      socket.value.on('qr-rejected', () => {
        console.log('QR rechazado')
        errorMessage.value = 'El inicio de sesión fue rechazado desde la aplicación móvil.'
        status.value = 'error'
        cleanup()
      })
      
      socket.value.on('qr-expired', () => {
        console.log('QR expirado')
        errorMessage.value = 'El código QR ha expirado.'
        status.value = 'error'
        cleanup()
      })
    }

    const startTimer = () => {
      timerInterval = setInterval(() => {
        remainingTime.value--
        
        if (remainingTime.value <= 0) {
          clearInterval(timerInterval)
          errorMessage.value = 'El código QR ha expirado.'
          status.value = 'error'
          cleanup()
        }
      }, 1000)
    }

    const cancelQRLogin = () => {
      cleanup()
      status.value = 'idle'
    }

    const cleanup = () => {
      if (timerInterval) {
        clearInterval(timerInterval)
        timerInterval = null
      }
      
      if (socket.value) {
        socket.value.disconnect()
        socket.value = null
      }
      
      isScanned.value = false
    }

    onUnmounted(() => {
      cleanup()
    })

    return {
      status,
      qrCodeSVG,
      isScanned,
      errorMessage,
      remainingTime,
      timerPercentage,
      startQRLogin,
      cancelQRLogin,
    }
  }
}
</script>

<style scoped>
.qr-login-container {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 20px;
}

.qr-login-card {
  background: white;
  border-radius: 20px;
  padding: 40px;
  max-width: 500px;
  width: 100%;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
  text-align: center;
}

.qr-idle, .qr-error {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.icon {
  font-size: 64px;
  margin-bottom: 20px;
}

.icon.success {
  color: #4caf50;
}

.icon.error {
  color: #f44336;
}

h2 {
  font-size: 28px;
  margin-bottom: 12px;
  color: #333;
}

p {
  font-size: 16px;
  color: #666;
  margin-bottom: 24px;
  line-height: 1.5;
}

.btn-primary, .btn-secondary, .btn-cancel {
  width: 100%;
  padding: 14px 28px;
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
  margin-top: 12px;
}

.btn-primary {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
}

.btn-primary:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(102, 126, 234, 0.4);
}

.btn-secondary {
  background: #f5f5f5;
  color: #666;
}

.btn-secondary:hover {
  background: #e0e0e0;
}

.btn-cancel {
  background: transparent;
  color: #666;
  border: 1px solid #ddd;
}

.btn-cancel:hover {
  background: #f5f5f5;
}

.qr-loading {
  padding: 40px 0;
}

.spinner {
  width: 50px;
  height: 50px;
  border: 4px solid #f3f3f3;
  border-top: 4px solid #667eea;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin: 0 auto 20px;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.qr-waiting {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.qr-header {
  margin-bottom: 24px;
}

.qr-code-wrapper {
  position: relative;
  margin-bottom: 24px;
}

.qr-code {
  padding: 20px;
  background: white;
  border-radius: 12px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  display: inline-block;
}

.qr-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(76, 175, 80, 0.9);
  border-radius: 12px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  color: white;
  animation: fadeIn 0.3s ease;
}

.checkmark {
  font-size: 72px;
  margin-bottom: 12px;
}

@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

.qr-instructions {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
  width: 100%;
  margin-bottom: 24px;
}

.instruction {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
}

.step {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: bold;
  font-size: 14px;
}

.instruction p {
  font-size: 12px;
  margin: 0;
  color: #666;
}

.qr-timer {
  width: 100%;
  height: 6px;
  background: #f0f0f0;
  border-radius: 3px;
  overflow: hidden;
  margin-bottom: 8px;
}

.timer-bar {
  height: 100%;
  background: linear-gradient(90deg, #667eea 0%, #764ba2 100%);
  transition: width 1s linear;
}

.timer-text {
  font-size: 12px;
  color: #999;
  margin-bottom: 16px;
}

.qr-success {
  padding: 40px 0;
}

@media (max-width: 600px) {
  .qr-login-card {
    padding: 24px;
  }

  .qr-instructions {
    grid-template-columns: 1fr;
  }

  .qr-code :deep(svg) {
    width: 250px !important;
    height: 250px !important;
  }
}
</style>
