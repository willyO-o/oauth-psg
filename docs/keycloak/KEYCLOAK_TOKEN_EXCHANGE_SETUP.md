# Configuración de Token Exchange en Keycloak

Esta guía detalla los pasos necesarios para habilitar el **Token Exchange** en Keycloak, permitiendo que la aplicación web intercambie tokens del cliente móvil por tokens del cliente web.

## ⚠️ IMPORTANTE: ¿Es Token Exchange necesario para ti?

**Token Exchange es complejo de configurar** y puede variar mucho entre versiones de Keycloak. Si encuentras dificultades con esta guía:

### 🚀 SOLUCIÓN SIMPLE RECOMENDADA

**Ve a [../qr-auth/QR_AUTH_SIMPLE_SETUP.md](../qr-auth/QR_AUTH_SIMPLE_SETUP.md)** para una configuración mucho más simple que:
- ✅ Toma solo 3 pasos
- ✅ Funciona en TODAS las versiones de Keycloak
- ✅ No requiere configurar permisos complejos
- ✅ No requiere client secrets

**Solo usa Token Exchange si:**
- Necesitas separación estricta entre clientes móvil y web
- Requieres auditoría separada por tipo de aplicación
- Estás configurando un entorno de producción con múltiples clientes

---

## 📋 Requisitos Previos

- Keycloak corriendo en `http://localhost:8080` (o `http://172.16.50.38:8080`)
- Realm: `login`
- Clientes ya creados:
  - `app-movil` (cliente público para la app móvil)
  - `app-frontend` (cliente público para el frontend web)
  - `backend-api` (cliente para el backend)

## 🔧 Pasos de Configuración

### Opción A: Versión Moderna de Keycloak (18+)

Si estás usando Keycloak 18 o superior, sigue estos pasos:

#### 1. Configurar Cliente `app-frontend` como Confidencial

1. Accede a Keycloak Admin Console: `http://localhost:8080`
2. Selecciona el realm **login**
3. Ve a **Clients** → **app-frontend**
4. En la pestaña **Settings**:
   - **Client authentication**: ✅ Activar (esto lo hace confidencial)
   - **Authorization**: ✅ Activar
   - **Authentication flow**:
     - ✅ Standard flow
     - ✅ Direct access grants
     - ✅ Service accounts roles
   - Haz clic en **Save**

5. Ve a la pestaña **Credentials**:
   - Copia el **Client Secret** generado
   - Guárdalo, lo necesitarás para el archivo `.env` del backend

#### 2. Habilitar Token Exchange a Nivel de Realm

Keycloak moderno requiere habilitar token exchange explícitamente:

1. Ve a **Realm Settings** → **Tokens**
2. Busca la opción **Token Exchange** (si está disponible) y actívala
3. Si no está disponible, el token exchange puede estar habilitado por defecto

#### 3. Configurar Permisos con Fine-Grained Authorization

##### Método 1: Usando Client Scopes (Recomendado para versiones modernas)

1. Ve a **Clients** → **app-frontend**
2. En la pestaña **Client scopes**, asegúrate de que tenga los scopes necesarios
3. Ve a **Clients** → **app-frontend** → **Permissions**
4. Activa **Permissions enabled**
5. **IMPORTANTE**: Si la lista dice "No permissions" y hay un botón para crear:
   
   a. Haz clic en **Create Permission** (o el botón similar que aparezca)
   
   b. Selecciona el tipo **Scope-based permission** o **Client-based permission**
   
   c. Configura el nuevo permiso:
      - **Name**: `token-exchange`
      - **Description**: `Permite intercambiar tokens desde app-movil`
      - **Resource**: Busca y selecciona `token-exchange` (si existe) o déjalo vacío
      - **Scopes**: Si hay un campo de scopes, déjalo vacío o selecciona los disponibles
      - **Apply Policy**: Si te pide una policy, necesitarás crear una primero (ve al paso siguiente)
   
   d. Si te pide crear una **Policy** primero:
      - Ve a **Clients** → **app-frontend** → **Authorization** → **Policies**
      - Haz clic en **Create policy** → Selecciona **Client Policy**
      - Configura:
        - **Name**: `app-movil-policy`
        - **Description**: `Permite que app-movil intercambie tokens`
        - **Clients**: Busca y selecciona **app-movil**
        - **Logic**: `Positive`
        - Guarda
      
      - Regresa a **Permissions** y crea el permiso con esta policy
   
   e. Guarda el permiso

6. **Verificar**: Debe aparecer al menos un permiso llamado `token-exchange` o similar en la lista

##### Método 2: Si el Método 1 es muy complicado

**⚠️ RECOMENDACIÓN**: Si encuentras que los permisos son muy complejos o confusos, **usa la Opción C** (sin Token Exchange) que es mucho más simple y no requiere estos permisos.

Si aún quieres intentarlo:

1. Ve a **Clients** → **app-frontend** → **Authorization** → **Policies**
2. Haz clic en **Create Policy** → **Client**
3. Configura:
   - **Name**: `app-movil-policy`
   - **Clients**: Selecciona `app-movil`
   - **Logic**: `POSITIVE`
   - Guarda

3. Ve a **Authorization** → **Permissions**
4. Haz clic en **Create Permission** → **Scope-based** o **Resource-based**
5. Configura:
   - **Name**: `token-exchange-permission`
   - **Resource**: Si hay un dropdown, busca `token-exchange` o déjalo vacío
   - **Scopes**: Déjalo vacío o selecciona lo que esté disponible
   - **Apply Policy**: Selecciona `app-movil-policy`
   - **Decision Strategy**: `Affirmative` o `Unanimous`
   - Guarda

### Opción B: Versión Antigua de Keycloak (antes de 18)

Si estás usando una versión anterior:

#### 1. Configurar Cliente `app-frontend` como Confidencial

1. Accede a Keycloak Admin Console: `http://localhost:8080`
2. Selecciona el realm **login**
3. Ve a **Clients** → **app-frontend**
4. En la pestaña **Settings**:
   - **Access Type**: Cambia de `public` a `confidential`
   - **Standard Flow Enabled**: ✅ Activado
   - **Direct Access Grants Enabled**: ✅ Activado
   - **Service Accounts Enabled**: ✅ Activado
   - **Authorization Enabled**: ✅ Activado
   - Haz clic en **Save**

5. Ve a la pestaña **Credentials**:
   - Copia el **Secret** generado
   - Guárdalo para el `.env`

#### 2. Configurar Permisos de Token Exchange

Sigue los pasos descritos en el **Método 2** de la Opción A.

### 🔍 Verificar Versión de Keycloak

Para saber qué versión tienes:
1. Ve a **Realm Settings** → **General**
2. La versión aparece en la parte inferior de la página
3. También puedes verla en la página de inicio de Keycloak Admin Console

### 🔄 Opción C: Solución Alternativa SIN Token Exchange

Si Token Exchange no está disponible o es muy complicado configurarlo, hay una **solución más simple**:

**📖 Guía completa**: [../qr-auth/QR_AUTH_SIMPLE_SETUP.md](../qr-auth/QR_AUTH_SIMPLE_SETUP.md)

#### Usar el mismo cliente para móvil y web

Esta solución funciona configurando ambas aplicaciones para usar el mismo cliente de Keycloak:

1. **En Keycloak**: Configura el cliente `app-frontend` para aceptar redirecciones de ambas apps:
   - Ve a **Clients** → **app-frontend**
   - En **Valid Redirect URIs** agrega:
     - `http://localhost:5173/*` (web)
     - `http://localhost:*` (web desarrollo)
     - `appmovil://oauth-callback` (móvil)
   - En **Web Origins** agrega:
     - `http://localhost:5173`
     - `http://localhost:*`
   - Guarda

2. **En la app móvil**: Cambia el `clientId` en [app-movil/src/config/keycloak.config.js](app-movil/src/config/keycloak.config.js):
   ```javascript
   clientId: 'app-frontend', // Cambiar de 'app-movil' a 'app-frontend'
   ```

3. **En el backend**: Actualiza [backend-psg/src/auth/qr-auth.service.ts](backend-psg/src/auth/qr-auth.service.ts) para usar directamente el token sin intercambio:
   ```typescript
   // En lugar de tokenExchange(), usa exchangeAuthCode() 
   // que ya retorna el token del móvil (que ahora es del mismo cliente)
   ```

4. **En el frontend**: El endpoint `/api/auth/qr/exchange` ya funciona correctamente

Esta solución es **más simple** y **no requiere** configuraciones avanzadas de permisos en Keycloak.

**Ventajas de esta solución:**
- ✅ Más simple de configurar
- ✅ Funciona en cualquier versión de Keycloak
- ✅ No requiere client secret
- ✅ Los tokens son del mismo cliente desde el inicio

**Desventajas:**
- ⚠️ Ambas apps comparten el mismo cliente (menos separación de concerns)
- ⚠️ No hay auditoria separada por tipo de aplicación

### 3. Verificar Configuración del Cliente `app-movil`

El cliente móvil debe estar correctamente configurado:

1. Ve a **Clients** → **app-movil**
2. En la pestaña **Settings**:
   - **Access Type**: `public`
   - **Standard Flow Enabled**: ✅ Activado
   - **Direct Access Grants Enabled**: ✅ Activado
   - **Valid Redirect URIs**:
     - `appmovil://oauth-callback`
     - `http://localhost:*` (para desarrollo)
   - Haz clic en **Save**

### 4. Configurar Variables de Entorno en el Backend

Actualiza el archivo `backend-psg/.env`:

```env
# Configuración de Keycloak
KEYCLOAK_URL=http://172.16.50.38:8080
KEYCLOAK_REALM=login
KEYCLOAK_CLIENT_ID=app-frontend
KEYCLOAK_CLIENT_SECRET=TU_CLIENT_SECRET_AQUI

# Cliente móvil para Token Exchange
KEYCLOAK_MOBILE_CLIENT_ID=app-movil
```

**Importante**: Reemplaza `TU_CLIENT_SECRET_AQUI` con el Secret que copiaste en el paso 1.5.

### 5. Reiniciar Servicios

Después de configurar todo:

```bash
# Reiniciar backend para cargar el nuevo client secret
cd backend-psg
npm run start:dev

# Reiniciar frontend (opcional, pero recomendado)
cd ../front-psg
npm run dev
```

## 🧪 Probar Token Exchange

### Flujo de Prueba

1. Abre el frontend web: `http://localhost:5173`
2. Ve a la página de **Login QR**
3. Abre la app móvil y escanea el QR
4. Confirma el login en la app móvil
5. El frontend debe:
   - Recibir el authCode
   - Llamar a `/api/auth/qr/token-exchange`
   - Backend intercambia el token del móvil por token del cliente web
   - Frontend recibe el token correcto y establece la sesión
   - Redirigir al dashboard con sesión persistente

### Verificar en Logs

**Backend:**
```
🔄 Iniciando Token Exchange con Keycloak...
✅ Token Exchange exitoso: { username: 'willy@gmail.com', hasAccessToken: true, hasRefreshToken: true, expiresIn: 300 }
```

**Frontend (Consola del Navegador):**
```
✅ QR confirmado con authCode: ...
🔄 Iniciando Token Exchange...
✅ Token Exchange exitoso: { username: 'willy@gmail.com', hasAccessToken: true, hasRefreshToken: true, expiresIn: 300 }
🔐 Configurando sesión con token intercambiado...
✅ Token válido para: willy@gmail.com
📋 Token emitido para cliente: app-frontend
✅ Keycloak configurado exitosamente
🔀 Redirigiendo al dashboard...
```

## ❌ Troubleshooting

### No encuentro las opciones de "Access Type" o "Authorization"

**Causa**: Estás usando Keycloak 18 o superior, donde la interfaz cambió.

**Solución**: 
- Usa **"Client authentication"** en lugar de "Access Type: confidential"
- Usa **"Authorization"** (switch) en lugar de "Authorization Enabled"
- Sigue la **Opción A** de esta guía

### No encuentro la pestaña "Permissions" o "Authorization"

**Causa**: Puede que tu versión de Keycloak no tenga estas funciones habilitadas, o la función Authorization no está activada.

**Solución**:
1. Asegúrate de activar **"Authorization"** en la configuración del cliente primero
2. Guarda los cambios y recarga la página
3. Si aún no aparece, considera usar la **Opción C** (sin Token Exchange)

### Token Exchange es muy complicado o no funciona

**Solución**: Usa la **Opción C** (Solución Alternativa SIN Token Exchange):
- Configura ambas apps para usar el mismo cliente `app-frontend`
- Mucho más simple de implementar
- Funciona en todas las versiones de Keycloak
- No requiere configuraciones avanzadas de permisos
- Guía completa: [../qr-auth/QR_AUTH_SIMPLE_SETUP.md](../qr-auth/QR_AUTH_SIMPLE_SETUP.md)

### Error: "Client not enabled to exchange token"

**Solución**: Verifica que:
- El cliente `app-frontend` tenga **Service Accounts Enabled**: ✅
- El cliente `app-frontend` tenga **Authorization Enabled**: ✅
- La policy `app-movil-can-exchange` esté creada y asociada al permiso

### Error: "Unauthorized client"

**Solución**: Verifica que:
- El `KEYCLOAK_CLIENT_SECRET` en el `.env` sea correcto
- El cliente `app-frontend` sea de tipo `confidential`

### Error: "Invalid token issuer"

**Solución**: Verifica que:
- Ambos tokens (móvil y web) provengan del mismo realm (`login`)
- El parámetro `subject_issuer` en el Token Exchange sea `app-movil`

### La sesión no persiste después del login

**Solución**: 
- Verifica que el token intercambiado esté emitido para `app-frontend` (no `app-movil`)
- Revisa que el navegador acepte cookies de Keycloak
- Confirma que el `localStorage` tenga los tokens guardados

### Error 400 en Token Exchange

**Solución**: Revisa los logs del backend para ver el error específico de Keycloak. Los errores comunes son:
- Client secret incorrecto
- Permisos no configurados correctamente
- Token del móvil expirado o inválido

## 🔐 Seguridad

### Consideraciones de Seguridad

1. **Client Secret**: Nunca expongas el client secret en el frontend. Solo debe estar en el backend.
2. **HTTPS**: En producción, usa HTTPS para todas las comunicaciones.
3. **Expiration**: Los tokens tienen tiempo de vida limitado. El refreshToken permite renovarlos.
4. **Scopes**: Considera limitar los scopes del token intercambiado según las necesidades de la aplicación web.

### Ventajas del Token Exchange

- ✅ **Seguridad**: Cada cliente tiene sus propios tokens
- ✅ **Persistencia**: Los tokens del cliente web funcionan correctamente con las cookies de Keycloak
- ✅ **Auditoría**: Keycloak registra el intercambio de tokens
- ✅ **Control**: Puedes revocar permisos de intercambio en cualquier momento

## 📚 Referencias

- [Keycloak Token Exchange Documentation](https://www.keycloak.org/docs/latest/securing_apps/#_token-exchange)
- [OAuth 2.0 Token Exchange (RFC 8693)](https://tools.ietf.org/html/rfc8693)

---

**Fecha de última actualización**: 13 de enero de 2026
