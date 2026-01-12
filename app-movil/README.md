# App Móvil PSG - React Native

Aplicación móvil desarrollada en React Native (Expo) con autenticación Keycloak OpenID Connect y funcionalidad de login web mediante código QR.

## 🚀 Características

- ✅ Autenticación con Keycloak OpenID Connect
- ✅ Toda la app protegida por sesión
- ✅ Generación de códigos QR para login web (similar a WhatsApp Web)
- ✅ Navegación protegida
- ✅ Almacenamiento seguro de tokens
- ✅ Actualización automática de tokens
- ✅ WebSocket en tiempo real para notificaciones QR

## 📋 Requisitos Previos

- Node.js 20.x o superior
- npm o yarn
- Expo CLI: `npm install -g expo-cli`
- Para desarrollo móvil:
  - Android: Android Studio con SDK configurado
  - iOS: Xcode (solo en macOS)
- Keycloak configurado y corriendo
- Backend PSG configurado y corriendo

## 🔧 Instalación

1. Navegar al directorio de la aplicación móvil:
```bash
cd app-movil
```

2. Instalar dependencias:
```bash
npm install
```

3. Configurar las URLs de Keycloak y backend:

Edita el archivo `src/config/keycloak.config.js`:

```javascript
export const keycloakConfig = {
  issuer: 'http://TU_IP:8080/realms/login',
  clientId: 'app-movil',
  redirectUrl: 'appmovil://oauth-callback',
  // ... resto de configuración
};

export const backendConfig = {
  baseURL: 'http://TU_IP:3000',
  socketURL: 'http://TU_IP:3000',
};
```

**IMPORTANTE**: Reemplaza `localhost` con tu IP local (ej: 192.168.1.x) para que funcione en dispositivos físicos.

## 🎯 Configuración de Keycloak

### Crear Cliente para App Móvil

1. Accede a Keycloak Admin Console: `http://localhost:8080`
2. Selecciona el realm `login`
3. Ve a **Clients** > **Create client**
4. Configura el cliente:

```
Client ID: app-movil
Client type: OpenID Connect
```

5. En la pestaña **Settings**:
```
Client authentication: OFF (cliente público)
Authorization: OFF
Standard flow: ON
Direct access grants: ON
Valid redirect URIs: 
  - appmovil://oauth-callback
  - exp://localhost:8081
Web origins: *
```

6. En la pestaña **Advanced**:
```
Access Token Lifespan: 5 Minutes
Client Session Idle: 30 Minutes
Client Session Max: 10 Hours
```

7. Guarda los cambios

## ▶️ Ejecutar la Aplicación

### Modo Desarrollo

```bash
npm start
```

Esto abrirá Expo DevTools en tu navegador.

### Ejecutar en Android

```bash
npm run android
```

O escanea el código QR con la app Expo Go desde tu dispositivo Android.

### Ejecutar en iOS (solo macOS)

```bash
npm run ios
```

O escanea el código QR con la cámara desde tu dispositivo iOS.

### Ejecutar en Web (solo para pruebas)

```bash
npm run web
```

**Nota**: La funcionalidad de OAuth puede tener limitaciones en web.

## 📱 Uso de la Aplicación

### Login con Keycloak

1. Abre la aplicación
2. Toca "Iniciar Sesión con Keycloak"
3. Serás redirigido al login de Keycloak
4. Ingresa tus credenciales
5. Serás redirigido de vuelta a la app

### Login Web con QR

1. En la app móvil, toca "Login Web con QR"
2. La app generará un código QR
3. En tu navegador web, ve a la aplicación Vue.js
4. Haz clic en "Iniciar sesión con QR"
5. El navegador mostrará un código QR
6. Escanea el código QR desde la app móvil
7. La sesión web se iniciará automáticamente

## 🏗️ Estructura del Proyecto

```
app-movil/
├── src/
│   ├── config/
│   │   └── keycloak.config.js       # Configuración de Keycloak y backend
│   ├── context/
│   │   └── AuthContext.js           # Contexto de autenticación
│   ├── screens/
│   │   ├── LoginScreen.js           # Pantalla de login
│   │   ├── HomeScreen.js            # Pantalla principal
│   │   ├── QRWebLoginScreen.js      # Pantalla de QR para web
│   │   └── LoadingScreen.js         # Pantalla de carga
│   └── services/
│       ├── api.js                   # Cliente Axios
│       └── qrAuthService.js         # Servicio de autenticación QR
├── App.js                           # Componente principal
├── app.json                         # Configuración de Expo
├── package.json
└── README.md
```

## 🔐 Seguridad

- Los tokens se almacenan de forma segura usando `expo-secure-store`
- Los tokens se refrescan automáticamente antes de expirar
- La comunicación con el backend usa HTTPS (en producción)
- El código QR expira después de 5 minutos

## 🐛 Solución de Problemas

### Error: "Unable to connect to Keycloak"

- Verifica que Keycloak esté corriendo en `http://localhost:8080`
- Si estás en un dispositivo físico, usa tu IP local en lugar de `localhost`
- Verifica que el firewall permita conexiones en el puerto 8080

### Error: "Invalid redirect URI"

- Verifica que `appmovil://oauth-callback` esté configurado en Keycloak
- Verifica que el `scheme` en `app.json` sea `appmovil`

### Error de WebSocket

- Verifica que el backend esté corriendo
- Verifica que Socket.IO esté instalado en el backend
- Revisa la configuración de CORS en el backend

### El QR no se escanea

- Verifica que la cámara tenga permisos
- Verifica que el código QR no esté expirado
- Verifica la conexión de red entre móvil y backend

## 📦 Construcción para Producción

### Android

```bash
expo build:android
```

### iOS

```bash
expo build:ios
```

## 🔄 Flujo de Autenticación QR

1. Usuario abre app móvil y se autentica con Keycloak
2. Usuario navega a "Login Web con QR"
3. App móvil genera código QR único con el backend
4. Usuario abre aplicación web en navegador
5. Usuario hace clic en "Iniciar sesión con QR"
6. Web muestra código QR y espera escaneo
7. Usuario escanea QR desde app móvil (usando cámara o captura)
8. App móvil confirma/rechaza login
9. Si confirma, web recibe token y sesión se inicia automáticamente

## 📄 Licencia

MIT

## 👥 Autor

PSG Team
