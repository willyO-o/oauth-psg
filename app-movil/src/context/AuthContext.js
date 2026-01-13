import React, { createContext, useState, useEffect, useContext } from 'react';
import * as AuthSession from 'expo-auth-session';
import * as WebBrowser from 'expo-web-browser';
import * as SecureStore from 'expo-secure-store';
import { keycloakConfig } from '../config/keycloak.config';
import axios from 'axios';

WebBrowser.maybeCompleteAuthSession();

const AuthContext = createContext({});

// Usar la configuración para crear el discovery
const discovery = {
  authorizationEndpoint: keycloakConfig.serviceConfiguration.authorizationEndpoint,
  tokenEndpoint: keycloakConfig.serviceConfiguration.tokenEndpoint,
  revocationEndpoint: keycloakConfig.serviceConfiguration.revocationEndpoint,
  endSessionEndpoint: keycloakConfig.serviceConfiguration.endSessionEndpoint,
};

export const AuthProvider = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [userInfo, setUserInfo] = useState(null);
  const [accessToken, setAccessToken] = useState(null);

  // Generar la URI de redirección correcta para Expo
  const redirectUri = AuthSession.makeRedirectUri({
    scheme: 'appmovil',
    path: 'oauth-callback'
  });

  console.log('📍 Redirect URI configurada:', redirectUri);

  // Configurar el request de autenticación con PKCE
  const [request, response, promptAsync] = AuthSession.useAuthRequest(
    {
      clientId: keycloakConfig.clientId,
      scopes: keycloakConfig.scopes,
      redirectUri: redirectUri,
      usePKCE: true, // Habilitar PKCE para seguridad
      responseType: AuthSession.ResponseType.Code,
    },
    discovery
  );

  useEffect(() => {
    checkAuthStatus();
  }, []);

  useEffect(() => {
    console.log('🔍 Request object:', request ? 'Configurado' : 'No configurado');
    if (request) {
      console.log('📍 Redirect URI final:', request.redirectUri);
    }
  }, [request]);

  useEffect(() => {
    if (response?.type === 'success') {
      const { code } = response.params;
      console.log('✅ Autenticación exitosa, intercambiando código...');
      exchangeCodeForToken(code);
    } else if (response?.type === 'error') {
      console.error('❌ Error en autenticación:', response.error);
      setIsLoading(false);
    } else if (response?.type === 'dismiss' || response?.type === 'cancel') {
      console.log('⚠️ Autenticación cancelada por el usuario');
      setIsLoading(false);
    }
  }, [response]);

  const checkAuthStatus = async () => {
    try {
      const token = await SecureStore.getItemAsync('accessToken');
      const refreshToken = await SecureStore.getItemAsync('refreshToken');
      const userInfoStr = await SecureStore.getItemAsync('userInfo');

      if (token && refreshToken) {
        // Verificar si el token sigue válido
        const tokenParts = token.split('.');
        const payload = JSON.parse(atob(tokenParts[1]));
        const expiresAt = payload.exp * 1000;

        if (expiresAt > Date.now()) {
          setAccessToken(token);
          setUserInfo(JSON.parse(userInfoStr));
          setIsAuthenticated(true);
        } else {
          // Intentar refrescar el token
          try {
            await refreshAccessToken(refreshToken);
          } catch (error) {
            console.error('Error al refrescar token:', error);
            await clearAuthState();
          }
        }
      }
    } catch (error) {
      console.error('Error al verificar estado de autenticación:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const exchangeCodeForToken = async (code) => {
    try {
      console.log('🔄 Intercambiando código por token...');
      
      // Verificar que request existe y tiene codeVerifier
      if (!request || !request.codeVerifier) {
        console.error('❌ Code verifier no disponible');
        setIsLoading(false);
        return;
      }

      const tokenResponse = await AuthSession.exchangeCodeAsync(
        {
          clientId: keycloakConfig.clientId,
          code,
          redirectUri: redirectUri,
          extraParams: {
            code_verifier: request.codeVerifier,
          },
        },
        discovery
      );

      console.log('✅ Token recibido exitosamente');
      await saveAuthState(tokenResponse);
      setIsAuthenticated(true);
      setIsLoading(false);
    } catch (error) {
      console.error('❌ Error al intercambiar código por token:', error);
      setIsLoading(false);
    }
  };

  const refreshAccessToken = async (refreshToken) => {
    try {
      const tokenResponse = await AuthSession.refreshAsync(
        {
          clientId: keycloakConfig.clientId,
          refreshToken,
        },
        discovery
      );

      await saveAuthState(tokenResponse);
      setIsAuthenticated(true);
      return tokenResponse.accessToken;
    } catch (error) {
      console.error('Error al refrescar token:', error);
      throw error;
    }
  };

  const login = () => {
    try {
      console.log('🔐 Iniciando proceso de login...');
      setIsLoading(true);
      promptAsync();
      return true;
    } catch (error) {
      console.error('❌ Error en login:', error);
      setIsLoading(false);
      return false;
    }
  };

  const logout = async () => {
    try {
      setIsLoading(true);
      const refreshToken = await SecureStore.getItemAsync('refreshToken');
      
      if (refreshToken) {
        try {
          await AuthSession.revokeAsync(
            {
              clientId: keycloakConfig.clientId,
              token: refreshToken,
            },
            discovery
          );
        } catch (error) {
          console.error('Error al revocar token:', error);
        }
      }
      
      await clearAuthState();
      setIsAuthenticated(false);
    } catch (error) {
      console.error('Error en logout:', error);
      await clearAuthState();
      setIsAuthenticated(false);
    } finally {
      setIsLoading(false);
    }
  };

  const saveAuthState = async (authResult) => {
    try {
      console.log('💾 Guardando estado de autenticación...');
      await SecureStore.setItemAsync('accessToken', authResult.accessToken);
      await SecureStore.setItemAsync('refreshToken', authResult.refreshToken);
      
      // Decodificar el token para obtener información del usuario
      const tokenParts = authResult.accessToken.split('.');
      const payload = JSON.parse(atob(tokenParts[1]));
      
      const userInfo = {
        sub: payload.sub,
        name: payload.name || payload.preferred_username,
        email: payload.email,
        username: payload.preferred_username,
        roles: payload.realm_access?.roles || [],
      };
      
      await SecureStore.setItemAsync('userInfo', JSON.stringify(userInfo));
      
      setUserInfo(userInfo);
      setAccessToken(authResult.accessToken);
      console.log('✅ Estado de autenticación guardado:', userInfo.username);
    } catch (error) {
      console.error('❌ Error al guardar estado de autenticación:', error);
    }
  };

  const clearAuthState = async () => {
    try {
      await SecureStore.deleteItemAsync('accessToken');
      await SecureStore.deleteItemAsync('refreshToken');
      await SecureStore.deleteItemAsync('userInfo');
      
      setUserInfo(null);
      setAccessToken(null);
    } catch (error) {
      console.error('Error al limpiar estado de autenticación:', error);
    }
  };

  const getAccessToken = async () => {
    try {
      const token = await SecureStore.getItemAsync('accessToken');
      const refreshToken = await SecureStore.getItemAsync('refreshToken');

      if (!token || !refreshToken) {
        return null;
      }

      // Verificar si el token está por expirar (menos de 5 minutos)
      const tokenParts = token.split('.');
      const payload = JSON.parse(atob(tokenParts[1]));
      const expiresIn = payload.exp * 1000 - Date.now();

      if (expiresIn < 5 * 60 * 1000) {
        // Refrescar token
        try {
          return await refreshAccessToken(refreshToken);
        } catch (error) {
          console.error('Error al refrescar token:', error);
          await clearAuthState();
          setIsAuthenticated(false);
          return null;
        }
      }

      return token;
    } catch (error) {
      console.error('Error al obtener token:', error);
      return null;
    }
  };

  return (
    <AuthContext.Provider
      value={{
        isAuthenticated,
        isLoading,
        userInfo,
        accessToken,
        login,
        logout,
        getAccessToken,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth debe ser usado dentro de un AuthProvider');
  }
  return context;
};
