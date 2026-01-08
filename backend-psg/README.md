# Backend NestJS con Keycloak y MySQL

Backend desarrollado con NestJS que implementa autenticación mediante Keycloak (OpenID Connect) y gestión de productos y categorías con MySQL.

## 🚀 Características

- ✅ Autenticación con Keycloak (OpenID Connect)
- ✅ Validación de tokens JWT de Keycloak
- ✅ Base de datos MySQL con TypeORM
- ✅ CRUD de Productos y Categorías
- ✅ Validación de datos con class-validator
- ✅ CORS habilitado para frontend Vue.js
- ✅ Guards de autenticación y roles

## 📋 Requisitos Previos

- Node.js (v18 o superior)
- MySQL (v8 o superior)
- Keycloak (configurado y en ejecución)

## 🔧 Instalación

1. **Clonar el repositorio e instalar dependencias:**

```bash
npm install
```

2. **Configurar variables de entorno:**

Copia el archivo `.env.example` a `.env` y configura los valores:

```bash
cp .env.example .env
```

Edita el archivo `.env` con tu configuración:

```env
PORT=3000
FRONTEND_URL=http://localhost:5173

# MySQL
DB_HOST=localhost
DB_PORT=3306
DB_USERNAME=root
DB_PASSWORD=tu_password
DB_DATABASE=backend_psg

# Keycloak
KEYCLOAK_URL=http://localhost:8080
KEYCLOAK_REALM=tu-realm
KEYCLOAK_CLIENT_ID=tu-cliente
```

3. **Crear la base de datos en MySQL:**

```sql
CREATE DATABASE backend_psg CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

## 🏃 Ejecución

### Modo desarrollo
```bash
npm run start:dev
```

### Modo producción
```bash
npm run build
npm run start:prod
```

El servidor estará disponible en: `http://localhost:3000/api`

## 🔐 Validación de Tokens de Keycloak

### ¿Cómo funciona?

El backend valida automáticamente los tokens JWT que envía tu frontend Vue.js mediante la estrategia Passport JWT configurada con Keycloak:

1. **El frontend envía el token** en el header Authorization:
   ```
   Authorization: Bearer <token>
   ```

2. **El backend valida el token** usando la clave pública de Keycloak (JWKS):
   - Descarga automáticamente las claves públicas desde: 
     `{KEYCLOAK_URL}/realms/{REALM}/protocol/openid-connect/certs`
   - Verifica la firma del token (RS256)
   - Valida el emisor (issuer)
   - Valida la audiencia (client_id)
   - Verifica que no esté expirado

3. **Si el token es válido**, extrae la información del usuario:
   ```typescript
   {
     userId: payload.sub,
     username: payload.preferred_username,
     email: payload.email,
     roles: payload.realm_access?.roles || [],
     clientRoles: payload.resource_access?.[CLIENT_ID]?.roles || []
   }
   ```

### Archivos clave de autenticación:

- **[src/auth/strategies/keycloak.strategy.ts](src/auth/strategies/keycloak.strategy.ts)**: Estrategia de validación JWT con Keycloak
- **[src/auth/guards/jwt-auth.guard.ts](src/auth/guards/jwt-auth.guard.ts)**: Guard para proteger rutas
- **[src/auth/guards/roles.guard.ts](src/auth/guards/roles.guard.ts)**: Guard para validar roles
- **[src/auth/decorators/current-user.decorator.ts](src/auth/decorators/current-user.decorator.ts)**: Decorador para obtener usuario actual

### Uso en controladores:

```typescript
@Controller('products')
@UseGuards(JwtAuthGuard) // Protege todas las rutas del controlador
export class ProductsController {
  
  @Get()
  findAll(@CurrentUser() user: any) {
    // user contiene la info del token JWT validado
    console.log('Usuario:', user.username);
    console.log('Roles:', user.roles);
    return this.productsService.findAll();
  }
}
```

### Proteger rutas con roles específicos:

```typescript
import { Roles } from '../auth/decorators/roles.decorator';
import { RolesGuard } from '../auth/guards/roles.guard';

@Post()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('admin') // Solo usuarios con rol 'admin'
create(@Body() createProductDto: CreateProductDto) {
  return this.productsService.create(createProductDto);
}
```

## 📚 API Endpoints

Todas las rutas requieren autenticación (token JWT en el header).

### Categorías

```
GET    /api/categories       - Listar todas las categorías
GET    /api/categories/:id   - Obtener una categoría
POST   /api/categories       - Crear categoría
PATCH  /api/categories/:id   - Actualizar categoría
DELETE /api/categories/:id   - Eliminar categoría
```

### Productos

```
GET    /api/products              - Listar todos los productos
GET    /api/products?categoryId=1 - Listar productos por categoría
GET    /api/products/:id          - Obtener un producto
POST   /api/products              - Crear producto
PATCH  /api/products/:id          - Actualizar producto
DELETE /api/products/:id          - Eliminar producto
```

## 🧪 Ejemplo de uso desde el frontend Vue.js

```javascript
// En tu composable o servicio de Vue
const token = keycloak.token; // Token obtenido de Keycloak

// Llamada al backend
const response = await fetch('http://localhost:3000/api/products', {
  headers: {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json'
  }
});

const products = await response.json();
```

## 🗄️ Estructura de Base de Datos

### Tabla: categories
```sql
- id (INT, PK, AUTO_INCREMENT)
- name (VARCHAR(100), UNIQUE)
- description (TEXT)
- isActive (BOOLEAN)
- createdAt (TIMESTAMP)
- updatedAt (TIMESTAMP)
```

### Tabla: products
```sql
- id (INT, PK, AUTO_INCREMENT)
- name (VARCHAR(200))
- description (TEXT)
- price (DECIMAL(10,2))
- stock (INT)
- sku (VARCHAR(100))
- isActive (BOOLEAN)
- categoryId (INT, FK -> categories)
- createdAt (TIMESTAMP)
- updatedAt (TIMESTAMP)
```

## 🔒 Configuración de Keycloak

Asegúrate de tener configurado en Keycloak:

1. **Realm** creado
2. **Cliente** con:
   - Client ID configurado
   - Access Type: public o confidential
   - Valid Redirect URIs configuradas
   - Web Origins configuradas (CORS)
3. **Usuarios** creados con roles asignados

## 📝 Notas Importantes

- **Seguridad**: En producción, cambia `DB_SYNCHRONIZE=false` y usa migraciones
- **CORS**: Ajusta `FRONTEND_URL` según tu entorno
- **Roles**: Puedes extender la validación de roles según tus necesidades
- **Tokens**: Los tokens se validan automáticamente usando las claves públicas de Keycloak

## 🐛 Troubleshooting

### Error: "Unable to verify token"
- Verifica que `KEYCLOAK_URL`, `KEYCLOAK_REALM` y `KEYCLOAK_CLIENT_ID` estén correctos
- Asegúrate de que Keycloak esté accesible desde el backend

### Error: "Unauthorized"
- Verifica que el token se envíe en el header `Authorization: Bearer <token>`
- Confirma que el token no esté expirado

### Error de conexión a MySQL
- Verifica las credenciales en el archivo `.env`
- Asegúrate de que MySQL esté en ejecución
- Confirma que la base de datos exista

## 📦 Estructura del Proyecto

```
backend-psg/
├── src/
│   ├── auth/                    # Módulo de autenticación
│   │   ├── decorators/          # Decoradores (CurrentUser, Roles)
│   │   ├── guards/              # Guards (JwtAuth, Roles)
│   │   ├── strategies/          # Estrategia Keycloak
│   │   └── auth.module.ts
│   ├── categories/              # Módulo de categorías
│   │   ├── dto/                 # DTOs de validación
│   │   ├── entities/            # Entidad TypeORM
│   │   ├── categories.controller.ts
│   │   ├── categories.service.ts
│   │   └── categories.module.ts
│   ├── products/                # Módulo de productos
│   │   ├── dto/
│   │   ├── entities/
│   │   ├── products.controller.ts
│   │   ├── products.service.ts
│   │   └── products.module.ts
│   ├── app.module.ts            # Módulo principal
│   └── main.ts                  # Punto de entrada
├── .env.example
├── package.json
├── tsconfig.json
└── README.md
```

## 🤝 Contribuciones

Las contribuciones son bienvenidas. Por favor, abre un issue o pull request.

## 📄 Licencia

MIT
