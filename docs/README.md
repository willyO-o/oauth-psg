# 📚 Documentación del Proyecto

Toda la documentación del sistema está organizada en esta carpeta por componente y tema.

## 📑 Índice de Documentación

### 🌐 General
Documentación del proyecto completo y guías de inicio:
- [PROJECT_SUMMARY.md](general/PROJECT_SUMMARY.md) - Resumen y arquitectura del proyecto
- [QUICK_START.md](general/QUICK_START.md) - Guía de inicio rápido
- [INSTALL_DEPENDENCIES.md](general/INSTALL_DEPENDENCIES.md) - Instalación de dependencias

### 🔐 Keycloak
Configuración del servidor de autenticación:
- [KEYCLOAK_SETUP.md](keycloak/KEYCLOAK_SETUP.md) - Setup inicial de Keycloak
- [KEYCLOAK_TOKEN_EXCHANGE_SETUP.md](keycloak/KEYCLOAK_TOKEN_EXCHANGE_SETUP.md) - Configuración avanzada de Token Exchange

### 📱 Autenticación QR
Sistema de login con código QR:
- [QR_AUTH_SIMPLE_SETUP.md](qr-auth/QR_AUTH_SIMPLE_SETUP.md) - ⭐ **Recomendado** - Configuración simple
- [QR_AUTH_GUIDE.md](qr-auth/QR_AUTH_GUIDE.md) - Guía completa del sistema QR

### 🔧 Componentes
Documentación específica de cada aplicación:
- [Backend NestJS](backend/README.md) - API REST y WebSockets
- [Frontend Vue.js](frontend/README.md) - Interfaz web
- [App Móvil React Native](app-movil/README.md) - Aplicación móvil
- [Assets de la App](app-movil/ASSETS_README.md) - Recursos y diseño

## 🚀 Rutas Rápidas

### ¿Primera vez?
1. Lee [INSTALL_DEPENDENCIES.md](general/INSTALL_DEPENDENCIES.md)
2. Sigue [QUICK_START.md](general/QUICK_START.md)
3. Configura [KEYCLOAK_SETUP.md](keycloak/KEYCLOAK_SETUP.md)
4. Implementa login QR con [QR_AUTH_SIMPLE_SETUP.md](qr-auth/QR_AUTH_SIMPLE_SETUP.md)

### ¿Problemas con login QR?
- **Solución simple**: [QR_AUTH_SIMPLE_SETUP.md](qr-auth/QR_AUTH_SIMPLE_SETUP.md)
- **Solución avanzada**: [KEYCLOAK_TOKEN_EXCHANGE_SETUP.md](keycloak/KEYCLOAK_TOKEN_EXCHANGE_SETUP.md)
- **Detalles del flujo**: [QR_AUTH_GUIDE.md](qr-auth/QR_AUTH_GUIDE.md)

### ¿Necesitas entender la arquitectura?
Lee [PROJECT_SUMMARY.md](general/PROJECT_SUMMARY.md)

## 📂 Estructura de Carpetas

```
docs/
├── general/           # Documentación general del proyecto
├── keycloak/          # Configuración de Keycloak
├── qr-auth/           # Sistema de autenticación QR
├── backend/           # Documentación del backend NestJS
├── frontend/          # Documentación del frontend Vue.js
└── app-movil/         # Documentación de la app móvil
```

## 🔍 Buscar por Tema

### Autenticación
- [KEYCLOAK_SETUP.md](keycloak/KEYCLOAK_SETUP.md)
- [QR_AUTH_SIMPLE_SETUP.md](qr-auth/QR_AUTH_SIMPLE_SETUP.md)
- [QR_AUTH_GUIDE.md](qr-auth/QR_AUTH_GUIDE.md)

### Configuración Inicial
- [INSTALL_DEPENDENCIES.md](general/INSTALL_DEPENDENCIES.md)
- [QUICK_START.md](general/QUICK_START.md)

### Desarrollo
- [Backend README](backend/README.md)
- [Frontend README](frontend/README.md)
- [App Móvil README](app-movil/README.md)

### Token Exchange
- [KEYCLOAK_TOKEN_EXCHANGE_SETUP.md](keycloak/KEYCLOAK_TOKEN_EXCHANGE_SETUP.md)

---

**Última actualización**: 13 de enero de 2026
