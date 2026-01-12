# Sistema PSG - OAuth con Keycloak y Login QR

Sistema completo de autenticación con Keycloak OpenID Connect que incluye backend (NestJS), frontend web (Vue.js) y aplicación móvil (React Native) con funcionalidad de login web mediante código QR.

## 🏗️ Arquitectura del Sistema

```
┌─────────────────────────────────────────────────────────────┐
│                        Keycloak                             │
│                   (Authentication Server)                    │
│                   http://localhost:8080                      │
└────────────┬──────────────────────────────┬─────────────────┘
             │                              │
             │ OpenID Connect               │ OpenID Connect
             │                              │
   ┌─────────▼──────────┐        ┌─────────▼──────────┐
   │   Frontend Web     │        │    App Móvil       │
   │     (Vue.js)       │        │  (React Native)    │
   │  localhost:5173    │        │     Expo           │
   └─────────┬──────────┘        └─────────┬──────────┘
             │                              │
             │ HTTP/REST                    │ HTTP/REST
             │ WebSocket                    │ WebSocket
             │                              │
   ┌─────────▼──────────────────────────────▼──────────┐
   │              Backend API                          │
   │              (NestJS)                             │
   │          http://localhost:3000                    │
   │                                                   │
   │  - Validación JWT                                 │
   │  - Gestión de sesiones QR                        │
   │  - WebSocket para QR en tiempo real              │
   └────────────────────┬──────────────────────────────┘
                        │
                        │ TypeORM
                        │
                 ┌──────▼──────┐
                 │    MySQL    │
                 │  Database   │
                 └─────────────┘
```

## 📦 Componentes del Sistema

### 1. Keycloak
- **Puerto**: 8080
- **Función**: Servidor de autenticación OpenID Connect
- **Realm**: `login`
- **Clientes**: 
  - `app-frontend` (Vue.js)
  - `app-movil` (React Native)

### 2. Backend (NestJS)
- **Puerto**: 3000
- **Funcionalidades**:
  - Validación de tokens JWT de Keycloak
  - API REST para categorías y productos
  - Sistema de autenticación QR con WebSocket
  - Gestión de sesiones QR en tiempo real

### 3. Frontend Web (Vue.js)
- **Puerto**: 5173
- **Funcionalidades**:
  - Login con Keycloak (redirección y popup)
  - Gestión de categorías
  - Login con código QR
  - Interfaz responsive

### 4. App Móvil (React Native/Expo)
- **Funcionalidades**:
  - Login con Keycloak OpenID Connect
  - Toda la app protegida por sesión
  - Generación de códigos QR para login web
  - Notificaciones en tiempo real vía WebSocket

## 🚀 Inicio Rápido

### Prerrequisitos

- Node.js 20.x o superior
- Docker y Docker Compose
- MySQL (o usar Docker)
- Git

### 1. Clonar el Repositorio

```bash
git clone <repository-url>
cd oauth-psg
```

### 2. Iniciar Keycloak

```bash
cd keycloack
docker run -p 127.0.0.1:8080:8080 \
   -e KC_BOOTSTRAP_ADMIN_USERNAME=admin \
   -e KC_BOOTSTRAP_ADMIN_PASSWORD=admin \
   -v ${PWD}/themes/:/opt/keycloak/themes \
   quay.io/keycloak/keycloak:26.5.0 \
   start-dev \
   --spi-theme-static-max-age=-1 \
   --spi-theme-cache-themes=false \
   --spi-theme-cache-templates=false
```

**Configurar Keycloak**: Ver [KEYCLOAK_SETUP.md](KEYCLOAK_SETUP.md)

### 3. Iniciar Backend

```bash
cd backend-psg
npm install
```

Crear archivo `.env`:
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
```

Iniciar en modo desarrollo:
```bash
npm run start:dev
```

### 4. Iniciar Frontend Web

```bash
cd front-psg
npm install
npm run dev
```

Acceder a: `http://localhost:5173`

### 5. Iniciar App Móvil

```bash
cd app-movil
npm install
```

Editar `src/config/keycloak.config.js` con tu IP local (reemplazar localhost).

```bash
npm start
```

Escanear QR con Expo Go o ejecutar en emulador:
```bash
npm run android  # Para Android
npm run ios      # Para iOS (solo macOS)
```

## 📚 Documentación

- [KEYCLOAK_SETUP.md](KEYCLOAK_SETUP.md) - Configuración completa de Keycloak
- [QR_AUTH_GUIDE.md](QR_AUTH_GUIDE.md) - Guía del sistema de autenticación QR
- [app-movil/README.md](app-movil/README.md) - Documentación de la app móvil

## 🔑 Credenciales por Defecto

### Keycloak Admin
- URL: `http://localhost:8080`
- Usuario: `admin`
- Contraseña: `admin`

### Usuario de Prueba (crear en Keycloak)
- Usuario: `admin`
- Contraseña: `admin123`
- Email: `admin@psg.com`

## 🎯 Funcionalidades Principales

### ✅ Autenticación con Keycloak
- Login tradicional con redirección
- Login con popup
- Refresh automático de tokens
- Single Sign-On (SSO)

### ✅ Login Web con QR
1. Usuario se autentica en app móvil
2. Genera código QR desde el móvil
3. Escanea QR desde aplicación web
4. Confirma/rechaza login desde móvil
5. Sesión web se inicia automáticamente

### ✅ Backend API
- Validación de tokens JWT
- CRUD de categorías
- CRUD de productos
- Sistema de roles y permisos
- WebSocket para QR en tiempo real

## 🔐 Seguridad

- ✅ Autenticación OAuth 2.0 / OpenID Connect
- ✅ Tokens JWT con firma RS256
- ✅ Validación de tokens en backend
- ✅ CORS configurado
- ✅ Almacenamiento seguro de tokens en móvil (SecureStore)
- ✅ Códigos QR con expiración (5 minutos)
- ✅ Limpieza automática de sesiones expiradas

## 🛠️ Stack Tecnológico

### Backend
- NestJS 10
- TypeScript
- TypeORM
- MySQL
- Passport JWT
- Socket.IO
- UUID

### Frontend Web
- Vue 3
- Vue Router
- Vite
- Axios
- Keycloak JS
- QRCode
- Socket.IO Client

### App Móvil
- React Native
- Expo
- React Navigation
- React Native App Auth
- Expo Secure Store
- React Native QRCode SVG
- Socket.IO Client

## 📱 Capturas de Pantalla

### App Móvil

#### Login
![Login Screen](docs/screenshots/mobile-login.png)

#### Home
![Home Screen](docs/screenshots/mobile-home.png)

#### QR Login
![QR Login Screen](docs/screenshots/mobile-qr.png)

### Frontend Web

#### Login con QR
![Web QR Login](docs/screenshots/web-qr-login.png)

#### Dashboard
![Dashboard](docs/screenshots/web-dashboard.png)

## 🧪 Testing

### Backend
```bash
cd backend-psg
npm test
```

### Frontend
```bash
cd front-psg
npm test
```

### App Móvil
```bash
cd app-movil
npm test
```

## 🔄 Flujo de Autenticación QR

```
1. Usuario abre app móvil → Login con Keycloak
2. Usuario toca "Login Web con QR"
3. App móvil genera código QR único
4. Usuario abre aplicación web
5. Usuario toca "Iniciar sesión con QR"
6. Web muestra código QR
7. Usuario escanea QR desde móvil (o captura imagen)
8. App móvil muestra confirmación
9. Usuario confirma en móvil
10. Web recibe token y sesión se inicia
11. Usuario es redirigido al dashboard
```

Ver más detalles en [QR_AUTH_GUIDE.md](QR_AUTH_GUIDE.md)

## 🐛 Solución de Problemas

### Backend no conecta con Keycloak
- Verifica que Keycloak esté corriendo en puerto 8080
- Verifica las variables de entorno en `.env`
- Revisa los logs del backend

### Frontend no puede hacer login
- Verifica que el cliente `app-frontend` esté configurado en Keycloak
- Verifica las URIs de redirección
- Limpia localStorage y cookies

### App móvil no conecta
- Cambia `localhost` por tu IP local en `keycloak.config.js`
- Verifica que el cliente `app-movil` esté configurado en Keycloak
- Verifica la configuración del scheme `appmovil://`

### WebSocket no funciona
- Verifica que Socket.IO esté instalado en backend
- Verifica la configuración de CORS
- Revisa la URL del WebSocket en frontend/móvil

## 📦 Estructura del Proyecto

```
oauth-psg/
├── app-movil/              # App móvil React Native
│   ├── src/
│   │   ├── config/         # Configuración de Keycloak
│   │   ├── context/        # Contexto de autenticación
│   │   ├── screens/        # Pantallas de la app
│   │   └── services/       # Servicios API
│   └── package.json
├── backend-psg/            # Backend NestJS
│   ├── src/
│   │   ├── auth/           # Módulo de autenticación
│   │   ├── categories/     # Módulo de categorías
│   │   └── products/       # Módulo de productos
│   └── package.json
├── front-psg/              # Frontend Vue.js
│   ├── src/
│   │   ├── components/     # Componentes reutilizables
│   │   ├── router/         # Configuración de rutas
│   │   ├── services/       # Servicios de API
│   │   └── views/          # Vistas/páginas
│   └── package.json
├── keycloack/              # Configuración de Keycloak
│   ├── themes/             # Temas personalizados
│   └── comando-docker-keycloack.txt
├── KEYCLOAK_SETUP.md       # Guía de configuración de Keycloak
├── QR_AUTH_GUIDE.md        # Guía del sistema QR
└── README.md               # Este archivo
```

## 🚀 Despliegue en Producción

### Backend
```bash
cd backend-psg
npm run build
npm run start:prod
```

### Frontend
```bash
cd front-psg
npm run build
# Servir desde dist/ con nginx o similar
```

### App Móvil
```bash
cd app-movil
expo build:android  # o expo build:ios
```

### Keycloak
- Usar base de datos en lugar de dev mode
- Configurar SSL/TLS
- Cambiar credenciales de admin
- Configurar backups

## 🤝 Contribución

1. Fork el proyecto
2. Crea una rama para tu feature (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abre un Pull Request

## 📄 Licencia

Este proyecto está bajo la Licencia MIT. Ver `LICENSE` para más detalles.

## 👥 Autores

- PSG Team

## 🙏 Agradecimientos

- [Keycloak](https://www.keycloak.org/)
- [NestJS](https://nestjs.com/)
- [Vue.js](https://vuejs.org/)
- [React Native](https://reactnative.dev/)
- [Expo](https://expo.dev/)

## 📞 Soporte

Para reportar problemas o solicitar ayuda:
- Abre un issue en GitHub
- Contacta al equipo de desarrollo

---

**Nota**: Este es un proyecto de demostración. Para producción, asegúrate de seguir las mejores prácticas de seguridad y configurar correctamente todos los servicios.
