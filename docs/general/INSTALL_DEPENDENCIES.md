# 🔧 Instalación de Dependencias Adicionales

Después de ejecutar `npm install` en cada proyecto, necesitas instalar algunas dependencias adicionales que fueron agregadas para el sistema de QR.

## 📦 Backend (NestJS)

```bash
cd backend-psg
npm install @nestjs/platform-socket.io @nestjs/websockets socket.io uuid
```

### Dependencias Instaladas:
- `@nestjs/platform-socket.io` - Plataforma Socket.IO para NestJS
- `@nestjs/websockets` - Soporte para WebSockets en NestJS
- `socket.io` - Librería WebSocket en tiempo real
- `uuid` - Generador de IDs únicos para sesiones QR

## 🌐 Frontend Web (Vue.js)

```bash
cd front-psg
npm install qrcode socket.io-client
```

### Dependencias Instaladas:
- `qrcode` - Generador de códigos QR
- `socket.io-client` - Cliente Socket.IO para comunicación en tiempo real

## 📱 App Móvil (React Native/Expo)

Las dependencias ya están listadas en `package.json` y se instalan con `npm install`:

```bash
cd app-movil
npm install
```

### Dependencias Principales:
- `expo` - Framework de React Native
- `react-native-app-auth` - Autenticación OAuth/OpenID Connect
- `expo-secure-store` - Almacenamiento seguro de tokens
- `react-native-qrcode-svg` - Generador de códigos QR
- `socket.io-client` - Cliente WebSocket
- `@react-navigation/native` - Navegación
- `axios` - Cliente HTTP

### Dependencias de Pares (Peer Dependencies)

Si recibes warnings sobre peer dependencies, instálalas:

```bash
npx expo install react-native-screens react-native-safe-area-context react-native-svg
```

## ✅ Verificar Instalación

### Backend:
```bash
cd backend-psg
npm list @nestjs/websockets socket.io uuid
```

Deberías ver las versiones instaladas sin errores.

### Frontend:
```bash
cd front-psg
npm list qrcode socket.io-client
```

### App Móvil:
```bash
cd app-movil
npm list react-native-app-auth socket.io-client
```

## 🐛 Solución de Problemas

### Error: "Cannot find module '@nestjs/websockets'"

```bash
cd backend-psg
rm -rf node_modules package-lock.json
npm install
npm install @nestjs/platform-socket.io @nestjs/websockets socket.io uuid
```

### Error: "qrcode not found" en Frontend

```bash
cd front-psg
npm install qrcode
```

### Error en App Móvil: "Unable to resolve module"

```bash
cd app-movil
npx expo install --fix
```

O reinstala todo:

```bash
cd app-movil
rm -rf node_modules package-lock.json
npm install
```

### Error de TypeScript en Backend

Si tienes errores de tipos, instala los tipos:

```bash
cd backend-psg
npm install --save-dev @types/uuid
```

## 📋 Lista de Verificación

Después de instalar, verifica que todo esté correcto:

### Backend:
- [ ] `@nestjs/websockets` instalado
- [ ] `socket.io` instalado
- [ ] `uuid` instalado
- [ ] Backend inicia sin errores: `npm run start:dev`

### Frontend:
- [ ] `qrcode` instalado
- [ ] `socket.io-client` instalado
- [ ] Frontend inicia sin errores: `npm run dev`

### App Móvil:
- [ ] Todas las dependencias instaladas
- [ ] No hay warnings críticos
- [ ] App inicia sin errores: `npm start`

## 🚀 Después de Instalar

1. Reinicia todos los servidores
2. Limpia cache si es necesario:
   ```bash
   # Backend
   cd backend-psg
   npm run build
   
   # Frontend
   cd front-psg
   rm -rf dist
   
   # App Móvil
   cd app-movil
   npx expo start --clear
   ```

3. Prueba que todo funcione:
   - Backend responde en http://localhost:3000
   - Frontend carga en http://localhost:5173
   - App móvil abre sin errores

## 📚 Versiones Recomendadas

```json
{
  "@nestjs/websockets": "^10.0.0",
  "@nestjs/platform-socket.io": "^10.0.0",
  "socket.io": "^4.8.1",
  "socket.io-client": "^4.8.1",
  "uuid": "^9.0.1",
  "qrcode": "^1.5.4"
}
```

## 💡 Notas Importantes

1. **Versiones de Socket.IO**: Asegúrate de que el servidor y el cliente usen versiones compatibles (ambos 4.x)

2. **React Native**: Usa `npx expo install` en lugar de `npm install` para dependencias específicas de Expo

3. **TypeScript**: Si usas TypeScript, instala los tipos correspondientes con `@types/`

4. **Cache**: Si algo no funciona, limpia el cache y reinstala

5. **Peer Dependencies**: Algunos paquetes requieren dependencias adicionales, instálalas si npm te lo indica

## 🔄 Script de Instalación Completo

Si prefieres instalar todo de una vez, ejecuta:

```powershell
# Backend
cd backend-psg
npm install
npm install @nestjs/platform-socket.io @nestjs/websockets socket.io uuid

# Frontend
cd ../front-psg
npm install
npm install qrcode socket.io-client

# App Móvil
cd ../app-movil
npm install

Write-Host "✅ Todas las dependencias instaladas correctamente" -ForegroundColor Green
```

O usa el script incluido:
```powershell
.\install.ps1
```

---

**¡Listo para comenzar a desarrollar!** 🎉
