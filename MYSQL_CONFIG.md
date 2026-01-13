# Script para configurar permisos de MySQL

## Opción 1: Permitir conexiones desde localhost (Ya aplicado en .env)
Este es el enfoque más seguro y ya está configurado.

## Opción 2: Permitir conexiones desde cualquier host (Si es necesario)

Si necesitas permitir conexiones desde cualquier host, ejecuta en MySQL:

```sql
-- Conectarse a MySQL como root
mysql -u root -p

-- Permitir conexiones desde cualquier host
CREATE USER IF NOT EXISTS 'root'@'%' IDENTIFIED BY '';
GRANT ALL PRIVILEGES ON backend_psg.* TO 'root'@'%';
FLUSH PRIVILEGES;

-- O si el usuario ya existe
GRANT ALL PRIVILEGES ON backend_psg.* TO 'root'@'%';
FLUSH PRIVILEGES;
```

## Opción 3: Permitir solo desde tu máquina específica

```sql
-- Reemplaza 'wil' con el nombre completo de tu máquina o IP
CREATE USER IF NOT EXISTS 'root'@'wil' IDENTIFIED BY '';
GRANT ALL PRIVILEGES ON backend_psg.* TO 'root'@'wil';
FLUSH PRIVILEGES;
```

## Crear la base de datos si no existe

```sql
CREATE DATABASE IF NOT EXISTS backend_psg CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

## Verificar usuarios y permisos

```sql
-- Ver usuarios existentes
SELECT User, Host FROM mysql.user;

-- Ver permisos de root
SHOW GRANTS FOR 'root'@'localhost';
```

## Configuración recomendada para desarrollo

La configuración actual usa `localhost`, que es la más segura para desarrollo local:
- ✅ DB_HOST=localhost
- ✅ DB_PORT=3306
- ✅ DB_USERNAME=root
- ✅ DB_PASSWORD= (vacío para desarrollo local)
- ✅ DB_DATABASE=backend_psg

## Reiniciar el backend después de los cambios

```powershell
# En la terminal del backend
npm run start:dev
```

## Si usas Docker para MySQL

Si estás usando MySQL en Docker, asegúrate de que:

1. El contenedor esté corriendo:
```powershell
docker ps
```

2. El puerto 3306 esté mapeado:
```powershell
docker run -d --name mysql-psg `
  -e MYSQL_ROOT_PASSWORD= `
  -e MYSQL_DATABASE=backend_psg `
  -e MYSQL_ALLOW_EMPTY_PASSWORD=yes `
  -p 3306:3306 `
  mysql:8.0
```

3. O usar Docker Compose (ver docker-compose.yml si existe)
