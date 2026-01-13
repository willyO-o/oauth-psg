# 🚀 Configuración Simple de Login QR (SIN Token Exchange)

Esta es la forma **MÁS SIMPLE** de hacer que el login QR funcione correctamente, sin necesidad de configurar Token Exchange ni permisos complejos en Keycloak.

> 📚 Para la configuración avanzada con Token Exchange, consulta [../keycloak/KEYCLOAK_TOKEN_EXCHANGE_SETUP.md](../keycloak/KEYCLOAK_TOKEN_EXCHANGE_SETUP.md)

## 💡 Concepto

En lugar de usar dos clientes diferentes (`app-movil` y `app-frontend`), ambas aplicaciones usarán el **mismo cliente**: `app-frontend`. De esta forma, los tokens son compatibles desde el inicio y no necesitan intercambiarse.

## ✅ Ventajas

- ✅ **Configuración muy simple** (solo 3 pasos)
- ✅ Funciona en **todas las versiones** de Keycloak
- ✅ **No requiere** client secret
- ✅ **No requiere** configurar permisos complejos
- ✅ Los tokens persisten correctamente en el navegador

## 📝 Pasos de Configuración

### 1️⃣ Configurar Keycloak

1. Abre Keycloak Admin Console: `http://localhost:8080`
2. Ve a **Clients** → **app-frontend**
3. En **Settings**:
   - Agrega en **Valid Redirect URIs**:
     ```
     http://localhost:5173/*
     http://localhost:*
     appmovil://oauth-callback
     ```
   - Agrega en **Web Origins**:
     ```
     http://localhost:5173
     http://localhost:*
     +
     ```
   - Guarda los cambios

### 2️⃣ Actualizar App Móvil

Edita el archivo `app-movil/src/config/keycloak.config.js`:

```javascript
export const keycloakConfig = {
  issuer: `${HOST_IP}:${KEYCLOAK_PORT}/realms/${REALM}`,
  clientId: 'app-frontend', // ⬅️ CAMBIO: Era 'app-movil', ahora 'app-frontend'
  redirectUri: 'appmovil://oauth-callback',
  scopes: ['openid', 'profile', 'email'],
  serviceConfiguration: {
    authorizationEndpoint: `${HOST_IP}:${KEYCLOAK_PORT}/realms/${REALM}/protocol/openid-connect/auth`,
    tokenEndpoint: `${HOST_IP}:${KEYCLOAK_PORT}/realms/${REALM}/protocol/openid-connect/token`,
    revocationEndpoint: `${HOST_IP}:${KEYCLOAK_PORT}/realms/${REALM}/protocol/openid-connect/revoke`,
  },
};
```

### 3️⃣ Limpiar Sesión Anterior en App Móvil

Si ya habías iniciado sesión con el cliente `app-movil`, necesitas cerrar sesión:

1. Abre la app móvil
2. Ve a **Perfil** o donde esté el botón de cerrar sesión
3. Cierra sesión
4. Vuelve a iniciar sesión (ahora usará `app-frontend`)

### 4️⃣ Reiniciar App Móvil (Desarrollo)

Si estás en desarrollo con Expo:

```bash
cd app-movil
npx expo start --clear
```

## 🎯 Cómo Funciona

### Flujo Original (Complejo - con Token Exchange)
```
1. App móvil usa cliente 'app-movil' → Token A
2. QR confirmado → Token A enviado a backend
3. Backend llama Token Exchange → Token A → Token B
4. Token B enviado a frontend
5. Frontend usa Token B (del cliente 'app-frontend')
```

### Flujo Simplificado (Nuevo)
```
1. App móvil usa cliente 'app-frontend' → Token A
2. QR confirmado → Token A enviado a backend
3. Backend retorna Token A directamente
4. Frontend usa Token A (del mismo cliente 'app-frontend')
✅ No hay intercambio, mismo token, todo funciona
```

## 🧪 Probar la Solución

1. **Inicia sesión en la app móvil** con el nuevo cliente:
   ```bash
   cd app-movil
   npx expo start --clear
   ```
   - Abre la app en tu dispositivo
   - Inicia sesión normalmente

2. **Genera QR en el frontend**:
   ```bash
   cd front-psg
   npm run dev
   ```
   - Abre `http://localhost:5173`
   - Ve a la página de **Login QR**

3. **Escanea y confirma**:
   - Escanea el QR desde la app móvil
   - Confirma el login
   - ✅ El frontend debe recibir el token y establecer la sesión correctamente

## 🔍 Verificar que Funciona

### En la consola del navegador (Frontend):
```
✅ QR confirmado con authCode: ...
🔄 Iniciando Token Exchange...
✅ Token Exchange exitoso: { username: 'willy@gmail.com', ... }
🔐 Configurando sesión con token intercambiado...
✅ Token válido para: willy@gmail.com
📋 Token emitido para cliente: app-frontend  ⬅️ IMPORTANTE: Debe decir 'app-frontend'
✅ Keycloak configurado exitosamente
🔀 Redirigiendo al dashboard...
```

### En los logs del backend:
```
📱 App móvil escaneando QR: ...
👤 Usuario autenticado: willy@gmail.com
✅ App móvil confirmando QR: ...
🔄 Intercambiando authCode por token...
✅ Token intercambiado exitosamente para: willy@gmail.com
```

## ⚠️ Notas Importantes

### Backend no necesita cambios
El backend ya está configurado para funcionar con esta solución. El endpoint `/api/auth/qr/exchange` retorna el token del móvil, que ahora es del cliente correcto (`app-frontend`).

### Frontend no necesita cambios
El frontend ya está configurado para recibir y usar el token. No importa si viene de Token Exchange o directamente, funciona igual.

### Eliminar cliente `app-movil` (Opcional)
Si ya no necesitas el cliente `app-movil` en Keycloak:
1. Ve a **Clients** → **app-movil**
2. Puedes eliminarlo o dejarlo (no afecta)

### Revertir si es necesario
Si quieres volver a usar Token Exchange en el futuro:
1. Cambia de nuevo `clientId: 'app-movil'` en la app móvil
2. Configura Token Exchange según [../keycloak/KEYCLOAK_TOKEN_EXCHANGE_SETUP.md](../keycloak/KEYCLOAK_TOKEN_EXCHANGE_SETUP.md)

## 🆚 Comparación: Token Exchange vs Cliente Único

| Característica | Token Exchange | Cliente Único |
|---|---|---|
| **Complejidad** | Alta | Baja |
| **Configuración Keycloak** | Compleja | Simple |
| **Requiere Client Secret** | ✅ Sí | ❌ No |
| **Separación de clientes** | ✅ Sí | ❌ No |
| **Auditoría separada** | ✅ Sí | ❌ No |
| **Funciona en cualquier versión** | ⚠️ Depende | ✅ Sí |
| **Persistencia de sesión** | ✅ Sí | ✅ Sí |
| **Recomendado para** | Producción | Desarrollo / POC |

## 🎓 Recomendación

- **Para desarrollo y pruebas**: Usa esta solución (Cliente Único) ⬅️ **RECOMENDADO AHORA**
- **Para producción**: Considera Token Exchange para mejor separación de concerns

---

**Fecha de última actualización**: 13 de enero de 2026
