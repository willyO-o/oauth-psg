import axios from "axios";
import keycloak from "./keycloackService";

const axiosInstance = axios.create({
    baseURL: import.meta.env.VITE_API_BASE_URL || "http://localhost:3000/api",
    timeout: 10000,
    headers: {
        "Content-Type": "application/json",
    },
});


axiosInstance.interceptors.request.use(async (config) => {
    try {
        await keycloak.updateToken(30); // Actualiza el token si va a expirar en 30 segundos
        if (keycloak.token) {
            config.headers.Authorization = `Bearer ${keycloak.token}`;
        }
    } catch (error) {
        console.error("Error updating token:", error);
        keycloak.login();
    }
    return config;
});

export default axiosInstance;