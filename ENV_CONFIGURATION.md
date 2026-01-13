# Resumen de Configuración de Variables de Entorno

## 📦 Archivos Configurados

### 1. **Backend (NestJS)** ✅ Ya configurado
**Archivo:** `backend-psg/.env`
```env
PORT=3000
FRONTEND_URL=http://localhost:5173
DB_HOST=localhost
DB_PORT=3306
KEYCLOAK_URL=http://localhost:8080
```

### 2. **Frontend (Vue.js)** ✅ Actualizado
**Archivo:** `front-psg/.env`
```env
VITE_API_BASE_URL=http://localhost:3000/api
VITE_WS_URL=http://localhost:3000
VITE_KEYCLOAK_URL=http://localhost:8080
```

**Archivos actualizados:**
- ✅ `front-psg/.env` - Variables configuradas
- ✅ `front-psg/src/views/QRLoginView.vue` - Usa `import.meta.env.VITE_WS_URL`
- ✅ `front-psg/src/services/axiosInstance.js` - Ya usaba `import.meta.env.VITE_API_BASE_URL`

### 3. **App Móvil (React Native/Expo)** ✅ Actualizado
**Archivo:** `app-movil/.env`
```env
HOST_IP=172.16.50.38
KEYCLOAK_PORT=8080
BACKEND_PORT=3000
KEYCLOAK_REALM=login
```

**Archivos actualizados:**
- ✅ `app-movil/.env` - Creado con configuración
- ✅ `app-movil/.env.example` - Template para otros desarrolladores
- ✅ `app-movil/babel.config.js` - Configurado para cargar .env
- ✅ `app-movil/src/config/keycloak.config.js` - Usa `process.env`

## 🚀 Configuración para Diferentes Escenarios

### Escenario 1: Todo en la misma máquina (localhost)
```env
# Backend (.env)
DB_HOST=localhost
FRONTEND_URL=http://localhost:5173
KEYCLOAK_URL=http://localhost:8080

# Frontend (.env)
VITE_API_BASE_URL=http://localhost:3000/api
VITE_WS_URL=http://localhost:3000
VITE_KEYCLOAK_URL=http://localhost:8080

# App Móvil (.env) - Solo para emulador
HOST_IP=localhost
```

### Escenario 2: Desarrollo con dispositivo móvil físico
```env
# Backend (.env) - Sin cambios
DB_HOST=localhost
FRONTEND_URL=http://localhost:5173
KEYCLOAK_URL=http://localhost:8080

# Frontend (.env) - Sin cambios
VITE_API_BASE_URL=http://localhost:3000/api
VITE_WS_URL=http://localhost:3000
VITE_KEYCLOAK_URL=http://localhost:8080

# App Móvil (.env) - USA TU IP LOCAL
HOST_IP=172.16.50.38  # ⚠️ Cambia esto a tu IP (ipconfig)
```

### Escenario 3: Acceso desde otra máquina en la red
```env
# Backend (.env)
DB_HOST=localhost
FRONTEND_URL=http://172.16.50.38:5173
KEYCLOAK_URL=http://172.16.50.38:8080

# Frontend (.env)
VITE_API_BASE_URL=http://172.16.50.38:3000/api
VITE_WS_URL=http://172.16.50.38:3000
VITE_KEYCLOAK_URL=http://172.16.50.38:8080

# App Móvil (.env)
HOST_IP=172.16.50.38
```

## 📝 Pasos Siguientes

### 1. Instalar dependencia en la App Móvil
```bash
cd app-movil
npm install react-native-dotenv --save-dev
```

### 2. Reiniciar todos los servicios

**Backend:**
```bash
cd backend-psg
npm run start:dev
```

**Frontend:**
```bash
cd front-psg
npm run dev
```

**App Móvil:**
```bash
cd app-movil
npm start -- --clear  # --clear limpia la caché
```

### 3. Verificar configuración

Al iniciar la app móvil, deberías ver en la consola:
```
📍 Configuración de red: {
  HOST_IP: '172.16.50.38',
  KEYCLOAK_PORT: '8080',
  BACKEND_PORT: '3000',
  KEYCLOAK_REALM: 'login'
}
```

## 🔧 Encontrar tu IP Local

### Windows:
```powershell
ipconfig
```
Busca "IPv4 Address" en la sección de tu adaptador de red activo.

### Mac/Linux:
```bash
ifconfig
# o
ip addr show
```

## ⚠️ Importante

1. **NO commitear archivos .env con datos sensibles** (ya están en .gitignore)
2. **Usa .env.example** como template para otros desarrolladores
3. **Reinicia los servicios** después de cambiar variables de entorno
4. **Backend CORS** ya está configurado para aceptar múltiples orígenes

## 🐛 Solución de Problemas

### Error: Variables no definidas en App Móvil
```bash
# Limpia la caché de Metro
npm start -- --clear
```

### Error CORS en Frontend
Verifica que `VITE_API_BASE_URL` en frontend coincida con el origen permitido en backend.

### Error 401 en App Móvil
Verifica que `HOST_IP` en app móvil sea accesible desde el dispositivo (usa tu IP de red local, no localhost).
