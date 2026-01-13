# Corrección de Autenticación QR - Guía de Solución

## Problema Identificado

El error 401 en la app móvil ocurría porque había una confusión en el flujo de autenticación QR. Específicamente:

1. El endpoint `/auth/qr/scan/:qrId` ahora **requiere autenticación** (lo llama la app móvil con su token)
2. El endpoint `/auth/qr/confirm/:qrId` **requiere autenticación** (lo llama la app móvil con su token)
3. El endpoint `/auth/qr/generate` **NO requiere autenticación** (lo llama la web sin estar autenticada)

## Cambios Realizados

### 1. Backend (NestJS) - `qr-auth.controller.ts`

**Correcciones aplicadas:**
- ✅ Agregado `@UseGuards(JwtAuthGuard)` al endpoint `/scan/:qrId`
- ✅ Mejorada la validación del token en `/confirm/:qrId`
- ✅ Agregados logs detallados para depuración
- ✅ Validación del token de autorización antes de procesar

**Endpoints actualizados:**
```typescript
// Requiere autenticación (app móvil)
@Post('scan/:qrId')
@UseGuards(JwtAuthGuard)
async scanQR(@Param('qrId') qrId: string, @Request() req)

// Requiere autenticación (app móvil)
@Post('confirm/:qrId')
@UseGuards(JwtAuthGuard)
async confirmQR(@Param('qrId') qrId: string, @Request() req, @Headers('authorization') authHeader: string)

// No requiere autenticación (web)
@Post('generate')
async generateQR()
```

### 2. Backend (NestJS) - `qr-auth.service.ts`

**Mejoras implementadas:**
- ✅ Logs detallados en todos los métodos
- ✅ Mejor manejo de errores y casos edge
- ✅ Validación del token móvil antes de confirmar
- ✅ Mensajes de error más descriptivos

**Logs agregados:**
- Generación de QR con información de sesión
- Marcado como escaneado con validaciones
- Confirmación con detalles del usuario
- Limpieza de sesiones expiradas

### 3. App Móvil (React Native) - `ScanQRScreen.js`

**Correcciones aplicadas:**
- ✅ Mejor extracción del qrId del QR (soporta JSON y texto plano)
- ✅ Validación del token antes de hacer llamadas al backend
- ✅ Logs detallados en cada paso del proceso
- ✅ Manejo de errores específicos (401, 400, etc.)
- ✅ Mensajes de error claros para el usuario

**Flujo mejorado:**
```javascript
1. Escanear QR → Extraer qrId
2. Obtener token de acceso (getAccessToken())
3. Validar token existe
4. POST /auth/qr/scan/:qrId (con Authorization header)
5. Mostrar alerta de confirmación al usuario
6. Si confirma: POST /auth/qr/confirm/:qrId (con Authorization header)
7. Notificar éxito o error
```

## Flujo Completo de Autenticación QR

### 1. Frontend Web (Vue.js)
1. Usuario accede a `/qr-login`
2. Se llama a `POST /api/auth/qr/generate` (sin autenticación)
3. Se muestra el código QR con el `qrId`
4. Se conecta al WebSocket para escuchar eventos

### 2. App Móvil (React Native)
1. Usuario ya autenticado abre "Escanear QR"
2. Escanea el código QR
3. Se extrae el `qrId` del QR
4. Se obtiene el token de acceso de Keycloak
5. Se llama a `POST /api/auth/qr/scan/:qrId` con el token
6. Se muestra alerta de confirmación
7. Si confirma: se llama a `POST /api/auth/qr/confirm/:qrId` con el token

### 3. Backend (NestJS)
1. Valida el token JWT de Keycloak
2. Marca la sesión como escaneada
3. Confirma la sesión y genera authCode
4. Notifica a la web vía WebSocket
5. Web intercambia authCode por token
6. Web inicia sesión con el token

## Verificación del Token

El token de la app móvil debe cumplir con:
- ✅ Estar emitido por Keycloak (`issuer` válido)
- ✅ Estar firmado correctamente (RS256)
- ✅ No estar expirado
- ✅ Contener los claims necesarios (sub, preferred_username, email)

## Pasos para Probar

### 1. Verificar Configuración de Keycloak

En el cliente `app-movil` de Keycloak:
- ✅ "Valid Redirect URIs": `appmovil://oauth-callback`
- ✅ "Access Type": `public`
- ✅ "Standard Flow Enabled": `ON`
- ✅ "Direct Access Grants Enabled": `ON`

### 2. Iniciar los Servicios

```powershell
# Terminal 1 - Backend
cd backend-psg
npm run start:dev

# Terminal 2 - Frontend Web
cd front-psg
npm run dev

# Terminal 3 - App Móvil
cd app-movil
npm start
```

### 3. Probar el Flujo Completo

#### Paso 1: Autenticarse en la App Móvil
1. Abrir la app móvil
2. Hacer clic en "Iniciar Sesión"
3. Completar el login con Keycloak
4. Verificar que se muestra la pantalla de inicio

#### Paso 2: Generar QR en la Web
1. Abrir `http://localhost:5173/qr-login`
2. Hacer clic en "Mostrar Código QR"
3. Verificar que se genera y muestra el QR

#### Paso 3: Escanear desde la App
1. En la app móvil, ir a "Escanear QR Web"
2. Escanear el código QR mostrado en la web
3. Verificar que aparece la alerta de confirmación

#### Paso 4: Confirmar Login
1. Hacer clic en "Confirmar" en la alerta
2. Verificar que se muestra el mensaje de éxito
3. Verificar que la web redirige al dashboard

### 4. Verificar Logs

#### Backend logs esperados:
```
📱 App móvil escaneando QR: <qrId>
👤 Usuario autenticado: <username>
✅ QR marcado como escaneado: <qrId>
✅ App móvil confirmando QR: <qrId>
👤 Usuario confirmando: <username>
✅ Login QR confirmado exitosamente para: <username>
```

#### App móvil logs esperados:
```
📷 QR escaneado: {"qrId":"...","url":"..."}
🔑 QR ID extraído: <qrId>
✅ Token obtenido, marcando QR como escaneado...
✅ QR marcado como escaneado
✅ Usuario confirmó el inicio de sesión
🔑 Enviando token al backend...
✅ Login QR confirmado: { success: true, ... }
```

## Solución de Problemas

### Error 401 al escanear QR

**Causa:** El token de la app móvil no es válido o está expirado.

**Solución:**
1. Cerrar sesión en la app móvil
2. Volver a iniciar sesión
3. Intentar escanear de nuevo

**Verificación:**
```javascript
// En la app móvil, verificar que getAccessToken() retorna un token válido
const token = await getAccessToken();
console.log('Token:', token ? 'Válido' : 'No válido');
```

### Error al confirmar QR

**Causa:** El QR ya no está en estado "scanned" o ha expirado.

**Solución:**
1. Generar un nuevo QR en la web
2. Escanear nuevamente desde la app
3. Confirmar rápidamente (antes de 5 minutos)

### WebSocket no conecta

**Causa:** El backend no está corriendo o la URL es incorrecta.

**Solución:**
1. Verificar que el backend está corriendo en `http://localhost:3000`
2. Verificar que el frontend usa la URL correcta en `QRLoginView.vue`
3. Verificar que no hay CORS issues

### Token no se valida correctamente

**Causa:** El issuer o JWKS URI no coinciden con Keycloak.

**Verificación en backend:**
```typescript
// backend-psg/src/auth/strategies/keycloak.strategy.ts
console.log('Keycloak Strategy configurada:');
console.log(`   Issuer: ${keycloakUrl}/realms/${realm}`);
console.log(`   JWKS URI: ${keycloakUrl}/realms/${realm}/protocol/openid-connect/certs`);
```

**Verificación en app móvil:**
```javascript
// app-movil/src/config/keycloak.config.js
// Asegurarse que HOST_IP está correctamente configurado
const HOST_IP = '172.16.50.38'; // Tu IP local
```

## Variables de Entorno Necesarias

### Backend (.env)
```env
KEYCLOAK_URL=http://172.16.50.38:8080
KEYCLOAK_REALM=login
KEYCLOAK_CLIENT_ID=backend-api
FRONTEND_URL=http://localhost:5173
```

### Frontend (.env)
```env
VITE_API_BASE_URL=http://localhost:3000/api
VITE_WS_URL=http://localhost:3000
```

### App Móvil (keycloak.config.js)
```javascript
const HOST_IP = '172.16.50.38'; // ⚠️ CAMBIAR POR TU IP LOCAL
```

## Próximos Pasos

1. ✅ Probar el flujo completo
2. ✅ Verificar que los logs muestran información correcta
3. ✅ Confirmar que la autenticación funciona sin errores 401
4. ⏳ Agregar más validaciones si es necesario
5. ⏳ Implementar refresh token automático si el token expira durante el escaneo

## Documentación Adicional

- [QR_AUTH_GUIDE.md](./QR_AUTH_GUIDE.md) - Guía completa de autenticación QR
- [KEYCLOAK_SETUP.md](./KEYCLOAK_SETUP.md) - Configuración de Keycloak
- [PROJECT_SUMMARY.md](./PROJECT_SUMMARY.md) - Resumen del proyecto
