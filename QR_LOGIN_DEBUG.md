# Guía de Depuración - Autenticación QR

## 📊 Logs Esperados en Cada Paso

### 1. Frontend Web - Generar QR
Al hacer clic en "Mostrar Código QR":
```
🔌 Conectando WebSocket a: http://localhost:3000
```

### 2. App Móvil - Escanear QR
Al escanear el código:
```
📷 QR escaneado: {"qrId":"...","url":"..."}
🔑 QR ID extraído: <uuid>
✅ Token obtenido, marcando QR como escaneado...
✅ QR marcado como escaneado
```

### 3. App Móvil - Confirmar Login
Al presionar "Confirmar":
```
✅ Usuario confirmó el inicio de sesión
🔑 Enviando tokens al backend...
🔑 RefreshToken obtenido: presente
✅ Login QR confirmado: { success: true, authCode: "...", ... }
✅ Sesión iniciada
```

### 4. Backend - Procesar Confirmación
```
✅ App móvil confirmando QR: <qrId>
👤 Usuario confirmando: <username>
✅ Login QR confirmado: { qrId: "...", username: "...", authCode: "...", hasRefreshToken: true }
✅ Login QR confirmado exitosamente para: <username>
```

### 5. Frontend Web - Recibir Confirmación
```
✅ QR confirmado con authCode: { authCode: "...", username: "...", email: "..." }
🔄 Intercambiando authCode por tokens...
✅ Tokens obtenidos: { username: "...", email: "...", hasAccessToken: true, hasRefreshToken: true }
🔐 Llamando a initWithToken...
🔐 Inicializando Keycloak con token del QR...
✅ Token QR configurado para: <username>
📊 Estado de autenticación: true
✅ Sesión inicializada correctamente
👤 Usuario: <username>
🔍 Keycloak.authenticated: true
🔍 Keycloak.token: presente
🔍 Keycloak.tokenParsed: presente
⏳ Esperando antes de redirigir...
🔀 Redirigiendo al dashboard...
✅ Usuario autenticado, permitiendo acceso
```

## 🔍 Verificaciones a Realizar

### Verificación 1: ¿Se está recibiendo el refreshToken?
Abre la **consola del frontend** después de escanear el QR y busca:
```
✅ Tokens obtenidos: { username: "...", hasAccessToken: true, hasRefreshToken: true/false }
```

Si `hasRefreshToken: false`, el problema está en el backend o la app móvil.

### Verificación 2: ¿Keycloak se está autenticando?
Busca en la consola del frontend:
```
🔍 Keycloak.authenticated: true/false
```

Si es `false`, el problema está en la función `initWithToken()`.

### Verificación 3: ¿El router permite el acceso?
Busca en la consola del frontend:
```
✅ Usuario autenticado, permitiendo acceso
```

Si ves `⚠️ Usuario no autenticado, redirigiendo a login`, el router no está detectando la autenticación.

## 🐛 Problemas Comunes y Soluciones

### Problema 1: "hasRefreshToken: false"

**Causa:** La app móvil no tiene refreshToken o no lo está enviando.

**Solución:**
1. En la app móvil, cierra sesión y vuelve a iniciar sesión
2. Verifica en la consola de la app móvil: `🔑 RefreshToken obtenido: presente`
3. Si es "ausente", el problema está en Keycloak o la configuración del cliente

### Problema 2: "Keycloak.authenticated: false"

**Causa:** El token no se está parseando correctamente o no es válido.

**Solución:**
1. Verifica que el token es de Keycloak (debe tener 3 partes separadas por puntos)
2. Intenta decodificar el token manualmente en jwt.io
3. Verifica que el `issuer` del token coincida con tu configuración de Keycloak

### Problema 3: Redirige a Keycloak después del QR

**Causa:** El router no detecta que el usuario está autenticado.

**Solución:**
1. Verifica los logs del router: `✅ Acceso permitido desde QR login`
2. Si no aparece, puede haber un problema de timing
3. Intenta aumentar el delay antes de redirigir en QRLoginView.vue

## 🔧 Configuración de Keycloak Necesaria

### Cliente "app-movil"
- ✅ Access Type: `public`
- ✅ Standard Flow Enabled: `ON`
- ✅ Direct Access Grants Enabled: `ON`
- ✅ Valid Redirect URIs: `appmovil://oauth-callback`

### Cliente "app-frontend"
- ✅ Access Type: `public`
- ✅ Valid Redirect URIs: `http://localhost:5173/*`
- ✅ Web Origins: `http://localhost:5173`

## 📝 Comandos de Depuración

### Ver logs del backend en tiempo real:
```powershell
cd backend-psg
npm run start:dev
# Busca logs como: ✅ Login QR confirmado exitosamente
```

### Ver logs del frontend:
Abre la consola del navegador (F12) y ve a la pestaña "Console"

### Ver logs de la app móvil:
En la terminal donde corre Expo, verás los logs de la app

## 🚨 Si Nada Funciona

1. **Limpia todo y reinicia:**
```powershell
# Backend
cd backend-psg
npm run start:dev

# Frontend
cd front-psg
rm -r node_modules/.vite
npm run dev

# App Móvil
cd app-movil
npx expo start --clear
```

2. **En la app móvil:**
- Cierra sesión
- Cierra completamente la app
- Vuelve a abrirla e inicia sesión

3. **En el frontend:**
- Abre en navegador privado/incógnito
- Borra todas las cookies y localStorage

## 📞 Información de Diagnóstico

Por favor, proporciona los siguientes logs si sigues teniendo problemas:

1. **Del frontend (consola del navegador):**
   - Todo lo que aparezca después de "QR confirmado con authCode"

2. **Del backend:**
   - Los logs de "App móvil confirmando QR"
   - Los logs de "Intercambiando authCode"

3. **De la app móvil:**
   - Los logs de "RefreshToken obtenido"
   - Los logs de "Login QR confirmado"
