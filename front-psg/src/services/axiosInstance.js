import axios from "axios";
import keycloak from "./keycloakService";

const axiosInstance = axios.create({
    baseURL: import.meta.env.VITE_API_BASE_URL || "http://localhost:3000/api",
    timeout: 10000,
    headers: {
        "Content-Type": "application/json",
    },
});


axiosInstance.interceptors.request.use(async (config) => {
    try {
        // Si hay token y refresh token, intentar actualizar
        if (keycloak.token && keycloak.refreshToken) {
            await keycloak.updateToken(30); // Actualiza el token si va a expirar en 30 segundos
        }
        
        // Si hay token (ya sea actualizado o no), agregarlo a la petición
        if (keycloak.token) {
            config.headers.Authorization = `Bearer ${keycloak.token}`;
            console.log('🔑 Token agregado a la petición:', config.method, config.url);
        } else {
            console.warn('⚠️ No hay token disponible para:', config.method, config.url);
        }
    } catch (error) {
        console.error("❌ Error al procesar token:", error);
        // Si falla el update pero hay token, usarlo de todas formas
        if (keycloak.token) {
            config.headers.Authorization = `Bearer ${keycloak.token}`;
            console.log('🔑 Usando token existente después de error');
        } else {
            // Solo redirigir a login si realmente no hay token
            keycloak.login();
        }
    }
    return config;
});

export default axiosInstance;