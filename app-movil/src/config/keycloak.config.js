// IMPORTANTE: Reemplaza '192.168.1.5' con la IP local de tu computadora
// Para encontrar tu IP en Windows: ipconfig (busca IPv4 Address)
// Para encontrar tu IP en Mac/Linux: ifconfig o ip addr
const HOST_IP = '192.168.1.5'; // ⚠️ CAMBIAR POR TU IP LOCAL

// Configuración de Keycloak para la aplicación móvil
export const keycloakConfig = {
  issuer: `http://${HOST_IP}:8080/realms/login`,
  clientId: 'app-movil',
  redirectUrl: 'appmovil://oauth-callback',
  scopes: ['openid', 'profile', 'email'],
  
  // URLs de Keycloak (requeridas por react-native-app-auth)
  serviceConfiguration: {
    authorizationEndpoint: `http://${HOST_IP}:8080/realms/login/protocol/openid-connect/auth`,
    tokenEndpoint: `http://${HOST_IP}:8080/realms/login/protocol/openid-connect/token`,
    revocationEndpoint: `http://${HOST_IP}:8080/realms/login/protocol/openid-connect/revoke`,
    endSessionEndpoint: `http://${HOST_IP}:8080/realms/login/protocol/openid-connect/logout`,
  },
};

// Configuración del backend
export const backendConfig = {
  baseURL: `http://${HOST_IP}:3000`, // URL de backend usando IP local
  socketURL: `http://${HOST_IP}:3000`, // URL para WebSocket usando IP local
};
