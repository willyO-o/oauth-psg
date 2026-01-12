# Configuración de Keycloak para el Proyecto PSG

Esta guía te ayudará a configurar Keycloak correctamente para que funcione con todas las aplicaciones del ecosistema PSG.

## 📋 Requisitos

- Docker instalado
- Puertos disponibles: 8080 (Keycloak)

## 🚀 Iniciar Keycloak

Ejecuta el comando Docker desde el directorio `keycloack`:

```powershell
docker run -p 127.0.0.1:8080:8080 `
   -e KC_BOOTSTRAP_ADMIN_USERNAME=admin `
   -e KC_BOOTSTRAP_ADMIN_PASSWORD=admin `
   -v ${PWD}/themes/:/opt/keycloak/themes `
   quay.io/keycloak/keycloak:26.5.0 `
   start-dev `
   --spi-theme-static-max-age=-1 `
   --spi-theme-cache-themes=false `
   --spi-theme-cache-templates=false
```

Accede a Keycloak Admin Console: `http://localhost:8080`
- Usuario: `admin`
- Contraseña: `admin`

## 🏗️ Configuración del Realm

### 1. Crear/Verificar Realm

Si no existe, crea un realm llamado `login`:

1. Haz clic en el selector de realms (arriba a la izquierda)
2. Click en "Create realm"
3. Name: `login`
4. Click en "Create"

### 2. Configurar Realm Settings

Ve a **Realm Settings**:

```
Display name: Login PSG
Enabled: ON
User Registration: ON (opcional)
Forgot Password: ON (opcional)
Remember Me: ON (opcional)
Login with email: ON
```

## 👥 Configuración de Clientes

### Cliente 1: Frontend Web (Vue.js)

1. Ve a **Clients** > **Create client**
2. Configura:

```
Client ID: app-frontend
Name: Frontend PSG (Vue.js)
Description: Aplicación web Vue.js
```

3. Click **Next**

4. Capability config:
```
Client authentication: OFF
Authorization: OFF
Authentication flow:
  ✓ Standard flow
  ✓ Direct access grants
```

5. Click **Next**

6. Login settings:
```
Root URL: http://localhost:5173
Home URL: http://localhost:5173
Valid redirect URIs:
  - http://localhost:5173/*
  - http://localhost:5173/dashboard
  - http://localhost:5173/popup-callback.html
Valid post logout redirect URIs:
  - http://localhost:5173/*
Web origins:
  - http://localhost:5173
  - *
```

7. Click **Save**

### Cliente 2: Backend API (NestJS)

**Nota**: El backend valida tokens pero no es un cliente OAuth. No necesita configuración adicional.

### Cliente 3: App Móvil (React Native)

1. Ve a **Clients** > **Create client**
2. Configura:

```
Client ID: app-movil
Name: App Móvil PSG
Description: Aplicación móvil React Native/Expo
```

3. Click **Next**

4. Capability config:
```
Client authentication: OFF (cliente público)
Authorization: OFF
Authentication flow:
  ✓ Standard flow
  ✓ Direct access grants
```

5. Click **Next**

6. Login settings:
```
Root URL: appmovil://
Valid redirect URIs:
  - appmovil://oauth-callback
  - exp://localhost:8081
  - exp://localhost:19000
  - exp://localhost:19002
Valid post logout redirect URIs:
  - appmovil://
Web origins:
  - *
```

7. Click **Save**

8. En la pestaña **Advanced Settings**:
```
Access Token Lifespan: 5 Minutes
Client Session Idle: 30 Minutes
Client Session Max: 10 Hours
```

## 👤 Crear Usuarios de Prueba

### Usuario 1: Admin

1. Ve a **Users** > **Create new user**
2. Configura:
```
Username: admin
Email: admin@psg.com
Email verified: ON
First name: Admin
Last name: PSG
```

3. Click **Create**

4. Ve a la pestaña **Credentials**
5. Click **Set password**
```
Password: admin123
Password confirmation: admin123
Temporary: OFF
```

6. Click **Save**

7. Ve a la pestaña **Role mapping**
8. Click **Assign role**
9. Busca y asigna roles relevantes

### Usuario 2: Regular

1. Repite el proceso con:
```
Username: usuario
Email: usuario@psg.com
Password: usuario123
```

## 🔑 Configuración de Roles (Opcional)

### Crear Roles de Realm

1. Ve a **Realm roles** > **Create role**
2. Crea los siguientes roles:

```
Role name: admin
Description: Administrador del sistema
```

```
Role name: user
Description: Usuario regular
```

```
Role name: manager
Description: Gestor
```

### Asignar Roles a Usuarios

1. Ve a **Users**
2. Selecciona un usuario
3. Ve a **Role mapping**
4. Click **Assign role**
5. Selecciona los roles apropiados

## 🔧 Configuración Avanzada

### Configurar Token Settings

Ve a **Realm settings** > **Tokens**:

```
Access Token Lifespan: 5 Minutes
Access Token Lifespan For Implicit Flow: 15 Minutes
Client login timeout: 1 Minutes
Login timeout: 30 Minutes
Login action timeout: 5 Minutes
User-Initiated Action Lifespan: 5 Minutes
Default Admin-Initiated Action Lifespan: 12 Hours
Email Verification: 12 Hours
IdP Account Link: 5 Minutes
Reset Password: 12 Hours
Execute Actions: 12 Hours
```

### Configurar CORS (si es necesario)

En cada cliente, ve a **Settings** y configura:

```
Web origins: 
  - *
  - http://localhost:5173
  - http://localhost:3000
```

**Nota**: En producción, reemplaza `*` con las URLs específicas.

## ✅ Verificar Configuración

### Test del Cliente Web

1. Abre `http://localhost:5173`
2. Click en "Iniciar sesión"
3. Deberías ser redirigido a Keycloak
4. Inicia sesión con `admin` / `admin123`
5. Deberías ser redirigido de vuelta

### Test del Cliente Móvil

1. Abre la app móvil
2. Click en "Iniciar Sesión con Keycloak"
3. Deberías ver el formulario de Keycloak
4. Inicia sesión
5. Deberías ver la pantalla principal

### Test del Backend

1. Obtén un token desde el frontend o móvil
2. Haz una petición al backend con el token:
```bash
curl -H "Authorization: Bearer YOUR_TOKEN" http://localhost:3000/categories
```
3. Deberías recibir una respuesta válida

## 🐛 Solución de Problemas

### Error: "Invalid redirect URI"

- Verifica que todas las URIs de redirección estén configuradas correctamente
- Incluye tanto `http://localhost:5173` como `http://localhost:5173/*`
- Para móvil, verifica el scheme `appmovil://oauth-callback`

### Error: "Client not found"

- Verifica que el Client ID coincida exactamente
- Frontend: `app-frontend`
- Móvil: `app-movil`

### Error: "Invalid token"

- Verifica que el token no haya expirado
- Verifica que el issuer sea correcto: `http://localhost:8080/realms/login`
- Verifica que el backend esté configurado con las mismas URLs

### Error CORS

- Agrega `*` a Web origins en el cliente
- En producción, usa URLs específicas

## 📝 Variables de Entorno

### Backend (.env)

```env
KEYCLOAK_URL=http://localhost:8080
KEYCLOAK_REALM=login
KEYCLOAK_CLIENT_ID=app-frontend
JWT_SECRET=your-secret-key-change-in-production
```

### Frontend (no necesita .env)

Las configuraciones están en el código:
- `src/services/keycloakService.js`

### Móvil

Las configuraciones están en:
- `src/config/keycloak.config.js`

## 🔄 Migrar a Producción

1. **Cambiar URLs**:
   - Reemplaza `localhost` con tu dominio
   - Usa HTTPS en producción

2. **Actualizar Redirect URIs**:
   - Agrega las URLs de producción
   - Mantén las de desarrollo si es necesario

3. **Seguridad**:
   - Cambia las contraseñas de admin
   - Usa secretos fuertes
   - Configura SSL/TLS
   - Restringe Web origins

4. **Backup**:
   - Exporta la configuración del realm
   - Guarda en control de versiones (sin secretos)

## 📚 Recursos

- [Documentación de Keycloak](https://www.keycloak.org/documentation)
- [Keycloak REST API](https://www.keycloak.org/docs-api/latest/rest-api/index.html)
- [OpenID Connect](https://openid.net/connect/)

## 📄 Licencia

MIT
