# 🚀 Guía de Inicio Rápido - Sistema PSG

Esta guía te llevará paso a paso para tener el sistema completo funcionando.

## ⏱️ Tiempo estimado: 20-30 minutos

---

## 📋 Paso 1: Instalación de Dependencias (5 min)

### Opción A: Script Automático (Recomendado)

```powershell
.\install.ps1
```

### Opción B: Manual

```bash
# Backend
cd backend-psg
npm install

# Frontend
cd ../front-psg
npm install

# App Móvil
cd ../app-movil
npm install
```

---

## 🔐 Paso 2: Configurar y Iniciar Keycloak (5 min)

### 2.1 Iniciar Keycloak

```powershell
cd keycloack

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

### 2.2 Acceder a Keycloak Admin

1. Abrir navegador: `http://localhost:8080`
2. Login con `admin` / `admin`

### 2.3 Crear Cliente para Frontend Web

1. Seleccionar realm `login` (crear si no existe)
2. **Clients** > **Create client**
3. Configurar:
   - Client ID: `app-frontend`
   - Client authentication: OFF
   - Standard flow: ✓
   - Direct access grants: ✓
4. **Save**
5. En Login settings:
   - Valid redirect URIs: `http://localhost:5173/*`
   - Web origins: `*`
6. **Save**

### 2.4 Crear Cliente para App Móvil

1. **Clients** > **Create client**
2. Configurar:
   - Client ID: `app-movil`
   - Client authentication: OFF
   - Standard flow: ✓
   - Direct access grants: ✓
3. **Save**
4. En Login settings:
   - Valid redirect URIs: 
     - `appmovil://oauth-callback`
     - `exp://localhost:8081`
   - Web origins: `*`
5. **Save**

### 2.5 Crear Usuario de Prueba

1. **Users** > **Create new user**
2. Configurar:
   - Username: `admin`
   - Email: `admin@psg.com`
   - Email verified: ✓
   - First name: Admin
   - Last name: PSG
3. **Create**
4. Ir a pestaña **Credentials**
5. **Set password**:
   - Password: `admin123`
   - Temporary: OFF
6. **Save**

---

## 🖥️ Paso 3: Configurar Backend (3 min)

### 3.1 Crear archivo .env

En `backend-psg/`, crear archivo `.env`:

```env
DB_HOST=localhost
DB_PORT=3306
DB_USERNAME=root
DB_PASSWORD=
DB_DATABASE=backend_psg
DB_SYNCHRONIZE=true
DB_LOGGING=false

KEYCLOAK_URL=http://localhost:8080
KEYCLOAK_REALM=login
KEYCLOAK_CLIENT_ID=app-frontend
JWT_SECRET=your-secret-key-change-in-production

FRONTEND_URL=http://localhost:5173
PORT=3000
```

### 3.2 Instalar dependencias adicionales del backend

```bash
cd backend-psg
npm install uuid @nestjs/platform-socket.io @nestjs/websockets socket.io
```

### 3.3 Iniciar Backend

```bash
npm run start:dev
```

**Verificar**: Deberías ver logs indicando que el servidor inició en puerto 3000

---

## 🌐 Paso 4: Iniciar Frontend Web (2 min)

### 4.1 Instalar dependencias adicionales del frontend

```bash
cd front-psg
npm install qrcode socket.io-client
```

### 4.2 Iniciar Frontend

```bash
npm run dev
```

**Verificar**: Abrir `http://localhost:5173` - deberías ver la página de inicio

---

## 📱 Paso 5: Configurar App Móvil (5 min)

### 5.1 Obtener tu IP local

En PowerShell:
```powershell
ipconfig
# Busca tu IPv4 (ej: 192.168.1.10)
```

### 5.2 Actualizar configuración

Editar `app-movil/src/config/keycloak.config.js`:

```javascript
export const keycloakConfig = {
  issuer: 'http://192.168.1.10:8080/realms/login', // TU IP
  // ... resto de la configuración
};

export const backendConfig = {
  baseURL: 'http://192.168.1.10:3000', // TU IP
  socketURL: 'http://192.168.1.10:3000', // TU IP
};
```

**⚠️ IMPORTANTE**: Reemplaza `192.168.1.10` con tu IP real

### 5.3 Actualizar Keycloak

En Keycloak Admin:
1. Cliente `app-movil` > Settings
2. Agregar a Valid redirect URIs:
   - `appmovil://oauth-callback`
   - `exp://<TU-IP>:8081` (ej: `exp://192.168.1.10:8081`)

### 5.4 Instalar Expo CLI (si no lo tienes)

```bash
npm install -g expo-cli
```

### 5.5 Iniciar App Móvil

```bash
cd app-movil
npm start
```

---

## ✅ Paso 6: Probar el Sistema (10 min)

### 6.1 Probar Frontend Web

1. Abrir `http://localhost:5173`
2. Click en "Iniciar sesión con Keycloak"
3. Login con `admin` / `admin123`
4. Deberías ver el dashboard

### 6.2 Probar App Móvil

#### En Expo Go (dispositivo físico):
1. Instalar Expo Go desde Play Store/App Store
2. Escanear el QR de la terminal
3. La app debería abrir
4. Click en "Iniciar Sesión con Keycloak"
5. Login con `admin` / `admin123`

#### En Emulador:
```bash
# Android
npm run android

# iOS (solo macOS)
npm run ios
```

### 6.3 Probar Login con QR 🎉

1. **En la app móvil**:
   - Asegúrate de estar logueado
   - Toca "Login Web con QR"
   - Se generará un código QR

2. **En el navegador web**:
   - Ve a `http://localhost:5173`
   - Click en "Iniciar sesión con QR"
   - Se mostrará un código QR

3. **Escanear**:
   - Usa la cámara del móvil para escanear el QR de la web
   - O captura pantalla y abre en móvil

4. **Confirmar**:
   - En el móvil, confirma el login
   - La web debería iniciar sesión automáticamente

---

## 🐛 Solución de Problemas Comunes

### Keycloak no inicia
```bash
# Verificar que el puerto 8080 esté libre
netstat -ano | findstr :8080

# Si está ocupado, detener el proceso o cambiar puerto
```

### Backend no conecta con Keycloak
- Verificar que Keycloak esté corriendo
- Verificar variables en `.env`
- Revisar logs del backend

### Frontend: "Invalid redirect URI"
- Verificar configuración en Keycloak
- Agregar `http://localhost:5173/*` a Valid redirect URIs
- Limpiar cache del navegador

### Móvil: "Unable to connect"
- Verificar que usas IP local, no `localhost`
- Verificar que móvil y PC estén en la misma red
- Verificar firewall de Windows
- Agregar URI en Keycloak: `appmovil://oauth-callback`

### QR no funciona
- Verificar que backend tenga Socket.IO instalado
- Verificar que ambos dispositivos tengan conexión
- Revisar logs del backend para errores

### Base de datos
Si no tienes MySQL instalado, puedes usar Docker:
```bash
docker run -p 3306:3306 --name mysql-psg \
  -e MYSQL_ROOT_PASSWORD=root \
  -e MYSQL_DATABASE=backend_psg \
  -d mysql:8.0
```

---

## 📊 Verificar que Todo Funcione

### Checklist:

- [ ] Keycloak corriendo en `http://localhost:8080`
- [ ] Backend corriendo en `http://localhost:3000`
- [ ] Frontend corriendo en `http://localhost:5173`
- [ ] App móvil abre sin errores
- [ ] Puedo hacer login en frontend web
- [ ] Puedo hacer login en app móvil
- [ ] Puedo generar QR en móvil
- [ ] Puedo escanear QR desde web
- [ ] Login con QR funciona correctamente

---

## 📚 Documentación Adicional

- **README.md**: Documentación completa del proyecto
- **KEYCLOAK_SETUP.md**: Configuración detallada de Keycloak
- **QR_AUTH_GUIDE.md**: Guía completa del sistema QR
- **app-movil/README.md**: Documentación de la app móvil

---

## 🎉 ¡Listo!

El sistema está completamente funcional. Ahora puedes:

1. ✅ Autenticar usuarios con Keycloak
2. ✅ Gestionar categorías y productos
3. ✅ Usar login web con QR desde el móvil
4. ✅ Explorar el código y adaptarlo a tus necesidades

---

## 💡 Próximos Pasos

- Personalizar la UI según tu marca
- Agregar más módulos (usuarios, reportes, etc.)
- Implementar notificaciones push
- Configurar CI/CD
- Preparar para producción

---

## 📞 Ayuda

Si tienes problemas:
1. Revisa los logs de cada servicio
2. Consulta la documentación en los archivos .md
3. Verifica la configuración de Keycloak
4. Asegúrate de que todos los puertos estén libres

---

**¡Disfruta construyendo tu aplicación!** 🚀
