# Sistema de Gestión con Autenticación QR

Sistema completo de gestión con autenticación mediante código QR, similar a WhatsApp Web. Incluye backend NestJS, frontend Vue.js, aplicación móvil React Native/Expo, y autenticación Keycloak.

## 📁 Estructura del Proyecto

```
tmas/
├── backend-psg/       # Backend API (NestJS + MySQL)
├── front-psg/         # Frontend Web (Vue.js + Vite)
├── app-movil/         # Aplicación Móvil (React Native + Expo)
├── keycloack/         # Tema personalizado de Keycloak
└── docs/              # 📚 Documentación organizada
    ├── general/       # Documentación general del proyecto
    ├── keycloak/      # Configuración de Keycloak
    ├── qr-auth/       # Sistema de autenticación QR
    ├── backend/       # Documentación del backend
    ├── frontend/      # Documentación del frontend
    └── app-movil/     # Documentación de la app móvil
```

## 🚀 Inicio Rápido

### 1️⃣ Instalación de Dependencias
Consulta: **[docs/general/INSTALL_DEPENDENCIES.md](docs/general/INSTALL_DEPENDENCIES.md)**

### 2️⃣ Guía de Inicio Rápido
Consulta: **[docs/general/QUICK_START.md](docs/general/QUICK_START.md)**

### 3️⃣ Configuración de Keycloak
Consulta: **[docs/keycloak/KEYCLOAK_SETUP.md](docs/keycloak/KEYCLOAK_SETUP.md)**

### 4️⃣ Configuración de Login QR
**Recomendado (Simple)**: **[docs/qr-auth/QR_AUTH_SIMPLE_SETUP.md](docs/qr-auth/QR_AUTH_SIMPLE_SETUP.md)**  
Alternativa (Avanzada): [docs/keycloak/KEYCLOAK_TOKEN_EXCHANGE_SETUP.md](docs/keycloak/KEYCLOAK_TOKEN_EXCHANGE_SETUP.md)

## 📚 Documentación Completa

### 🌐 General
- **[Resumen del Proyecto](docs/general/PROJECT_SUMMARY.md)** - Descripción general y arquitectura
- **[Instalación de Dependencias](docs/general/INSTALL_DEPENDENCIES.md)** - Requisitos previos
- **[Guía de Inicio Rápido](docs/general/QUICK_START.md)** - Cómo levantar el proyecto

### 🔐 Keycloak
- **[Configuración de Keycloak](docs/keycloak/KEYCLOAK_SETUP.md)** - Setup inicial de Keycloak
- **[Token Exchange Setup](docs/keycloak/KEYCLOAK_TOKEN_EXCHANGE_SETUP.md)** - Configuración avanzada (opcional)

### 📱 Autenticación QR
- **[QR Auth - Setup Simple](docs/qr-auth/QR_AUTH_SIMPLE_SETUP.md)** - ⭐ Recomendado - Configuración rápida
- **[QR Auth - Guía Completa](docs/qr-auth/QR_AUTH_GUIDE.md)** - Documentación detallada del flujo QR

### 🔧 Por Componente
- **[Backend](docs/backend/README.md)** - Documentación del backend NestJS
- **[Frontend](docs/frontend/README.md)** - Documentación del frontend Vue.js
- **[App Móvil](docs/app-movil/README.md)** - Documentación de la app React Native
- **[Assets de la App](docs/app-movil/ASSETS_README.md)** - Guía de recursos de la app móvil

## 🛠️ Stack Tecnológico

### Backend
- **NestJS** - Framework Node.js
- **MySQL** - Base de datos
- **Keycloak** - Autenticación y autorización
- **Socket.io** - WebSockets para notificaciones en tiempo real
- **TypeScript** - Tipado estático

### Frontend
- **Vue.js 3** - Framework reactivo
- **Vite** - Build tool
- **Keycloak-js** - Cliente de Keycloak
- **Axios** - Cliente HTTP

### App Móvil
- **React Native** - Framework móvil
- **Expo** - Toolchain y plataforma
- **Expo Camera** - Escaneo de QR
- **Expo Auth Session** - Autenticación OAuth

### Infraestructura
- **Keycloak 8080** - Servidor de autenticación
- **MySQL** - Base de datos relacional
- **Docker** - Contenedores (opcional)

## ⚡ Comandos Rápidos

### Levantar todo el sistema

```bash
# Terminal 1 - Backend
cd backend-psg
npm run start:dev

# Terminal 2 - Frontend
cd front-psg
npm run dev

# Terminal 3 - App Móvil
cd app-movil
npx expo start
```

### Variables de entorno

Cada proyecto necesita su archivo `.env`:
- `backend-psg/.env` - Configuración del backend
- `front-psg/.env` - URLs del backend y Keycloak
- `app-movil/.env` - IPs y puertos para desarrollo

## 🌟 Características Principales

- ✅ Autenticación con Keycloak (OAuth 2.0 / OpenID Connect)
- ✅ Login QR similar a WhatsApp Web
- ✅ CRUD de Productos y Categorías
- ✅ Sistema de roles y permisos
- ✅ Notificaciones en tiempo real (WebSockets)
- ✅ Tema personalizado en Keycloak
- ✅ App móvil nativa (Android/iOS)
- ✅ Interfaz web responsiva

## 🔒 Seguridad

- Autenticación centralizada con Keycloak
- Tokens JWT para comunicación segura
- Refresh tokens para sesiones persistentes
- Validación de tokens en el backend
- Guards de autorización por roles

## 📱 Flujo de Login QR

1. Usuario abre la app móvil e inicia sesión con Keycloak
2. Usuario accede a la web y selecciona "Login con QR"
3. La web genera un código QR único
4. Usuario escanea el QR desde la app móvil
5. Usuario confirma el inicio de sesión en la app
6. La web recibe confirmación y establece la sesión automáticamente

## 🤝 Contribuir

Para contribuir al proyecto:
1. Lee la documentación en [docs/general/PROJECT_SUMMARY.md](docs/general/PROJECT_SUMMARY.md)
2. Sigue las guías de configuración
3. Revisa el código existente en cada componente

## 📝 Notas de Desarrollo

- **Desarrollo local**: Usa `localhost` en las URLs
- **Desarrollo en red local**: Usa tu IP local (ej: `172.16.50.38`)
- **Keycloak**: Debe estar corriendo en puerto `8080`
- **Backend**: Puerto `3000`
- **Frontend**: Puerto `5173`
- **App Móvil**: Puerto dinámico de Expo (generalmente `8081`)

## 🐛 Troubleshooting

Si encuentras problemas:
1. Verifica que Keycloak esté corriendo
2. Revisa los logs del backend
3. Confirma que las variables de entorno estén configuradas
4. Consulta la documentación específica en `docs/`

## 📧 Soporte

Para problemas específicos, consulta:
- **Problemas de Keycloak**: [docs/keycloak/](docs/keycloak/)
- **Problemas de QR Auth**: [docs/qr-auth/](docs/qr-auth/)
- **Problemas de Backend**: [docs/backend/](docs/backend/)
- **Problemas de Frontend**: [docs/frontend/](docs/frontend/)
- **Problemas de App Móvil**: [docs/app-movil/](docs/app-movil/)

---

**Última actualización**: 13 de enero de 2026  
**Versión del proyecto**: 1.0.0
