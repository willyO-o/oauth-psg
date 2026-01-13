# Instalación de dependencias para variables de entorno

## App Móvil (React Native/Expo)

Para que la app móvil cargue variables desde `.env`, instala:

```bash
cd app-movil
npm install react-native-dotenv --save-dev
```

Luego, el `babel.config.js` ya está configurado para usar las variables.

## Después de la instalación:

1. **Reinicia el servidor de Expo** para que cargue las nuevas variables:
   ```bash
   npm start -- --clear
   ```

2. **Verifica las variables** en la consola al iniciar la app:
   ```
   📍 Configuración de red: { HOST_IP: '172.16.50.38', ... }
   ```

## Configuración de variables por entorno

### Para desarrollo local (emulador/mismo dispositivo):
```env
HOST_IP=localhost
```

### Para desarrollo con dispositivo físico (misma red WiFi):
```env
HOST_IP=192.168.1.100  # Tu IP local (ipconfig/ifconfig)
```

### Backend y Frontend ya están configurados para usar localhost por defecto
