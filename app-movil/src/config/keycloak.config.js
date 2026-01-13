// Configuración dinámica usando variables de entorno
// Las variables se cargan desde el archivo .env en la raíz del proyecto
// Para cambiar la IP, edita el archivo .env y reinicia la app

// Obtener la IP del host desde variables de entorno o usar valor por defecto
const HOST_IP = process.env.HOST_IP || '172.16.50.38';
const KEYCLOAK_PORT = process.env.KEYCLOAK_PORT || '8080';
const BACKEND_PORT = process.env.BACKEND_PORT || '3000';
const KEYCLOAK_REALM = process.env.KEYCLOAK_REALM || 'login';

console.log('📍 Configuración de red:', {
  HOST_IP,
  KEYCLOAK_PORT,
  BACKEND_PORT,
  KEYCLOAK_REALM,
});

// Configuración de Keycloak para la aplicación móvil
export const keycloakConfig = {
  issuer: `http://${HOST_IP}:${KEYCLOAK_PORT}/realms/${KEYCLOAK_REALM}`,
  clientId: 'app-movil',
  redirectUrl: 'appmovil://oauth-callback',
  scopes: ['openid', 'profile', 'email'],
  
  // URLs de Keycloak (requeridas por expo-auth-session)
  serviceConfiguration: {
    authorizationEndpoint: `http://${HOST_IP}:${KEYCLOAK_PORT}/realms/${KEYCLOAK_REALM}/protocol/openid-connect/auth`,
    tokenEndpoint: `http://${HOST_IP}:${KEYCLOAK_PORT}/realms/${KEYCLOAK_REALM}/protocol/openid-connect/token`,
    revocationEndpoint: `http://${HOST_IP}:${KEYCLOAK_PORT}/realms/${KEYCLOAK_REALM}/protocol/openid-connect/revoke`,
    endSessionEndpoint: `http://${HOST_IP}:${KEYCLOAK_PORT}/realms/${KEYCLOAK_REALM}/protocol/openid-connect/logout`,
  },
};

// Configuración del backend
export const backendConfig = {
  baseURL: `http://${HOST_IP}:${BACKEND_PORT}`, // URL de backend
  socketURL: `http://${HOST_IP}:${BACKEND_PORT}`, // URL para WebSocket
};
