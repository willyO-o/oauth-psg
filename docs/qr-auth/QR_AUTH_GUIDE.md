# Sistema de Autenticación con QR - Guía Completa

Esta guía explica cómo funciona el sistema de login web mediante código QR, similar a WhatsApp Web.

## 🎯 Flujo de Autenticación QR

### Diagrama de Flujo

```
┌─────────────┐         ┌──────────────┐         ┌─────────────┐
│  App Móvil  │         │   Backend    │         │  Web (Vue)  │
│ (Autenticada)│         │   (NestJS)   │         │             │
└──────┬──────┘         └──────┬───────┘         └──────┬──────┘
       │                       │                        │
       │  1. Usuario abre      │                        │
       │     "Login Web QR"    │                        │
       │                       │                        │
       │  2. POST /auth/qr/generate                    │
       │  ────────────────────>│                        │
       │                       │                        │
       │  3. Genera QR ID      │                        │
       │  <────────────────────│                        │
       │                       │                        │
       │  4. Muestra código QR │                        │
       │     en pantalla       │                        │
       │                       │                        │
       │                       │  5. Usuario abre web   │
       │                       │     y toca "Login QR"  │
       │                       │  <─────────────────────│
       │                       │                        │
       │                       │  6. GET /auth/qr/generate
       │                       │  <─────────────────────│
       │                       │                        │
       │                       │  7. Genera código QR   │
       │                       │  ──────────────────────>
       │                       │                        │
       │                       │  8. Muestra QR y       │
       │                       │     conecta WebSocket  │
       │                       │                        │
       │                       │  9. POST /auth/qr/scan │
       │                       │  <─────────────────────│
       │                       │                        │
       │ 10. WebSocket:        │                        │
       │     "qr-scanned"      │                        │
       │  <────────────────────│                        │
       │                       │                        │
       │ 11. Usuario confirma  │                        │
       │     en móvil          │                        │
       │                       │                        │
       │ 12. POST /auth/qr/confirm                     │
       │  ────────────────────>│                        │
       │                       │                        │
       │                       │ 13. Genera token y     │
       │                       │     notifica WebSocket │
       │                       │                        │
       │                       │ 14. WebSocket:         │
       │                       │     "qr-confirmed"     │
       │                       │  ──────────────────────>
       │                       │                        │
       │                       │ 15. Recibe token y     │
       │                       │     redirige a dashboard
       │                       │                        │
```

## 🔧 Componentes del Sistema

### 1. Backend (NestJS)

#### Endpoints

##### POST /auth/qr/generate
Genera un nuevo código QR para login web.

**Autenticación**: Requiere JWT de Keycloak

**Request**: 
```json
{
  "headers": {
    "Authorization": "Bearer <token>"
  }
}
```

**Response**:
```json
{
  "qrId": "uuid-v4",
  "qrCode": "{\"qrId\":\"...\",\"url\":\"...\"}",
  "expiresIn": 300
}
```

##### GET /auth/qr/status/:qrId
Obtiene el estado actual de una sesión QR.

**Response**:
```json
{
  "qrId": "uuid",
  "status": "pending|scanned|confirmed|rejected|expired",
  "expiresAt": "2024-01-12T10:30:00Z"
}
```

##### POST /auth/qr/scan/:qrId
Marca un código QR como escaneado (llamado desde la web).

**Response**:
```json
{
  "success": true,
  "message": "QR escaneado correctamente"
}
```

##### POST /auth/qr/confirm/:qrId
Confirma el login desde la app móvil.

**Autenticación**: Requiere JWT de Keycloak

**Response**:
```json
{
  "success": true,
  "token": "jwt-token-for-web-session"
}
```

##### POST /auth/qr/reject/:qrId
Rechaza el login desde la app móvil.

**Autenticación**: Requiere JWT de Keycloak

**Response**:
```json
{
  "success": true,
  "message": "Login QR rechazado"
}
```

#### WebSocket Events

##### Cliente → Servidor

- `subscribe-qr`: Suscribirse a actualizaciones de un QR específico
  ```javascript
  socket.emit('subscribe-qr', qrId)
  ```

- `unsubscribe-qr`: Desuscribirse de actualizaciones
  ```javascript
  socket.emit('unsubscribe-qr', qrId)
  ```

##### Servidor → Cliente

- `qr-scanned`: El código QR fue escaneado
  ```javascript
  { qrId: 'uuid' }
  ```

- `qr-confirmed`: El login fue confirmado
  ```javascript
  { qrId: 'uuid', token: 'jwt-token' }
  ```

- `qr-rejected`: El login fue rechazado
  ```javascript
  { qrId: 'uuid' }
  ```

- `qr-expired`: El código QR expiró
  ```javascript
  { qrId: 'uuid' }
  ```

### 2. App Móvil (React Native)

#### Pantalla QRWebLoginScreen

1. **Genera código QR**:
   ```javascript
   const data = await qrAuthService.generateQRCode(token)
   ```

2. **Muestra código QR**: Renderiza el QR usando `react-native-qrcode-svg`

3. **Conecta WebSocket**: Escucha eventos en tiempo real

4. **Maneja confirmación**: Usuario puede confirmar o rechazar

#### Servicio qrAuthService

```javascript
// Generar código QR
generateQRCode(accessToken)

// Verificar estado
checkQRStatus(qrId, accessToken)

// Confirmar login
confirmQRLogin(qrId, accessToken)

// Rechazar login
rejectQRLogin(qrId, accessToken)
```

### 3. Frontend Web (Vue.js)

#### Vista QRLoginView

1. **Solicita código QR al backend**
2. **Genera QR visual** usando librería `qrcode`
3. **Conecta WebSocket** para actualizaciones
4. **Notifica escaneo** al backend
5. **Espera confirmación** del móvil
6. **Recibe token** y autentica usuario

## 🔐 Seguridad

### Medidas Implementadas

1. **Expiración de códigos**: Los QR expiran en 5 minutos
2. **Tokens únicos**: Cada QR tiene un UUID único
3. **Autenticación requerida**: Solo usuarios autenticados pueden generar QR
4. **Validación de usuario**: Solo el usuario que generó el QR puede confirmarlo
5. **WebSocket seguro**: Comunicación en tiempo real con autenticación
6. **Limpieza automática**: Sesiones expiradas se limpian automáticamente

### Estados del QR

```
pending   → Esperando ser escaneado
scanned   → Escaneado, esperando confirmación
confirmed → Confirmado, sesión iniciada
rejected  → Rechazado por el usuario
expired   → Tiempo agotado
```

## 📱 Experiencia de Usuario

### En la App Móvil

1. Usuario inicia sesión con Keycloak
2. Navega a "Login Web con QR"
3. Ve código QR generado
4. Espera que la web lo escanee
5. Recibe notificación de escaneo
6. Confirma o rechaza el login

### En la Aplicación Web

1. Usuario abre aplicación web
2. Hace clic en "Iniciar sesión con QR"
3. Ve código QR en pantalla
4. Usuario lo escanea (o captura) desde móvil
5. Web muestra "Código escaneado"
6. Al confirmar, sesión se inicia automáticamente
7. Es redirigido al dashboard

## 🎨 Personalización

### Cambiar tiempo de expiración

En `backend-psg/src/auth/qr-auth.service.ts`:

```typescript
private readonly QR_EXPIRATION_TIME = 5 * 60 * 1000; // 5 minutos
```

### Cambiar diseño del QR

En `app-movil/src/screens/QRWebLoginScreen.js`:

```javascript
<QRCode
  value={qrData.qrCode}
  size={250}
  backgroundColor="white"
  color="black"
  logo={require('../assets/logo.png')} // Agregar logo
/>
```

### Personalizar notificaciones

En `backend-psg/src/auth/qr-auth.gateway.ts`, puedes agregar más eventos:

```typescript
notifyCustomEvent(qrId: string, data: any) {
  const clients = this.qrSubscriptions.get(qrId);
  if (clients) {
    clients.forEach((clientId) => {
      this.server.to(clientId).emit('custom-event', { qrId, ...data });
    });
  }
}
```

## 🧪 Testing

### Test Manual - Backend

1. Iniciar backend:
```bash
cd backend-psg
npm run start:dev
```

2. Obtener token de Keycloak

3. Generar QR:
```bash
curl -X POST http://localhost:3000/auth/qr/generate \
  -H "Authorization: Bearer <token>"
```

### Test Manual - Flujo Completo

1. Iniciar backend
2. Iniciar frontend web
3. Iniciar app móvil
4. En móvil: Login con Keycloak
5. En móvil: Abrir "Login Web con QR"
6. En web: Abrir navegador y hacer clic en "Login con QR"
7. Escanear QR desde móvil (o capturar imagen)
8. En móvil: Confirmar login
9. Verificar que web inicia sesión

## 🐛 Troubleshooting

### El QR no se genera

- ✅ Verifica que el backend esté corriendo
- ✅ Verifica que el usuario esté autenticado
- ✅ Revisa logs del backend

### WebSocket no conecta

- ✅ Verifica que Socket.IO esté instalado
- ✅ Verifica configuración de CORS
- ✅ Revisa la URL del WebSocket

### El escaneo no funciona

- ✅ Verifica que el endpoint `/auth/qr/scan` funcione
- ✅ Verifica que el QR no esté expirado
- ✅ Revisa el formato del JSON en el QR

### No se recibe confirmación

- ✅ Verifica conexión WebSocket
- ✅ Verifica que el usuario sea el mismo
- ✅ Revisa logs de ambos servicios

## 📊 Monitoreo

### Logs del Backend

El sistema registra automáticamente:
- Generación de códigos QR
- Escaneos
- Confirmaciones/rechazos
- Expiraciones
- Limpieza de sesiones

Busca en los logs:
```
🔑 QR generado: qrId
✅ Notificado QR escaneado
✅ Notificado QR confirmado
❌ Notificado QR rechazado
⏰ Notificado QR expirado
🗑️ Limpiadas X sesiones QR expiradas
```

## 🚀 Mejoras Futuras

1. **Notificaciones push**: Alertar al móvil cuando alguien intenta escanear
2. **Historial de sesiones**: Mostrar dispositivos conectados
3. **Múltiples sesiones**: Permitir varios dispositivos a la vez
4. **Biometría**: Requerir huella/Face ID para confirmar
5. **Geolocalización**: Verificar ubicación del login
6. **Revocación remota**: Cerrar sesiones desde el móvil

## 📄 Referencias

- [Socket.IO Documentation](https://socket.io/docs/)
- [React Native QRCode](https://github.com/awesomejerry/react-native-qrcode-svg)
- [node-qrcode](https://github.com/soldair/node-qrcode)
- [NestJS WebSockets](https://docs.nestjs.com/websockets/gateways)

## 📝 Licencia

MIT
