import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { v4 as uuidv4 } from 'uuid';

interface QRSession {
  qrId: string;
  userId?: string;
  username?: string;
  email?: string;
  status: 'pending' | 'scanned' | 'confirmed' | 'rejected' | 'expired';
  createdAt: Date;
  expiresAt: Date;
  token?: string;
  authCode?: string;
  mobileAccessToken?: string;
  mobileRefreshToken?: string;
}

@Injectable()
export class QrAuthService {
  private qrSessions: Map<string, QRSession> = new Map();
  private readonly QR_EXPIRATION_TIME = 10 * 60 * 1000; // 10 minutos

  constructor(private jwtService: JwtService) {
    // Limpiar sesiones expiradas cada minuto
    setInterval(() => {
      this.cleanExpiredSessions();
    }, 60000);
  }

  async generateQRCode(user: any = null): Promise<{
    qrId: string;
    qrCode: string;
    expiresIn: number;
  }> {
    const qrId = uuidv4();
    const expiresAt = new Date(Date.now() + this.QR_EXPIRATION_TIME);

    const session: QRSession = {
      qrId,
      userId: user?.userId,
      username: user?.username,
      email: user?.email,
      status: 'pending',
      createdAt: new Date(),
      expiresAt,
    };

    this.qrSessions.set(qrId, session);

    // El código QR contendrá el ID y la URL para escanear
    const qrCode = JSON.stringify({
      qrId,
      url: `${process.env.FRONTEND_URL || 'http://localhost:5173'}/qr-login/${qrId}`,
    });

    console.log('📱 QR generado:', {
      qrId,
      expiresAt: expiresAt.toISOString(),
      totalSessions: this.qrSessions.size,
    });

    return {
      qrId,
      qrCode,
      expiresIn: this.QR_EXPIRATION_TIME / 1000, // en segundos
    };
  }

  async getQRStatus(qrId: string): Promise<QRSession | null> {
    const session = this.qrSessions.get(qrId);
    
    if (!session) {
      return null;
    }

    // Verificar si expiró
    if (new Date() > session.expiresAt) {
      session.status = 'expired';
      this.qrSessions.set(qrId, session);
    }

    return session;
  }

  async markAsScanned(qrId: string): Promise<boolean> {
    const session = this.qrSessions.get(qrId);

    if (!session) {
      console.error('❌ QR no encontrado:', qrId);
      return false;
    }

    // Permitir escanear nuevamente si ya está en estado 'scanned'
    // Esto evita errores cuando el usuario escanea múltiples veces
    if (session.status !== 'pending' && session.status !== 'scanned') {
      console.error('❌ QR no está en estado válido para escanear:', {
        qrId,
        status: session.status,
      });
      return false;
    }

    if (new Date() > session.expiresAt) {
      console.error('❌ QR expirado:', {
        qrId,
        expiresAt: session.expiresAt,
        ahora: new Date(),
      });
      session.status = 'expired';
      this.qrSessions.set(qrId, session);
      return false;
    }

    // Si ya está escaneado, no hacer nada pero retornar true
    if (session.status === 'scanned') {
      console.log('ℹ️ QR ya estaba escaneado, permitiendo continuar:', qrId);
      return true;
    }

    session.status = 'scanned';
    this.qrSessions.set(qrId, session);
    console.log('✅ QR marcado como escaneado:', qrId);
    return true;
  }

  async confirmQRLogin(
    qrId: string,
    user: any,
    mobileAccessToken: string,
    mobileRefreshToken?: string,
  ): Promise<{
    success: boolean;
    authCode?: string;
    username?: string;
    email?: string;
  }> {
    const session = this.qrSessions.get(qrId);

    if (!session) {
      console.error('❌ QR no encontrado al confirmar:', qrId);
      return { success: false };
    }

    if (session.status !== 'scanned' && session.status !== 'pending') {
      console.error('❌ QR no está en estado correcto para confirmar:', {
        qrId,
        status: session.status,
      });
      return { success: false };
    }

    if (new Date() > session.expiresAt) {
      console.error('❌ QR expirado al confirmar:', {
        qrId,
        expiresAt: session.expiresAt,
      });
      session.status = 'expired';
      this.qrSessions.set(qrId, session);
      return { success: false };
    }

    if (!mobileAccessToken) {
      console.error('❌ Token de acceso no proporcionado');
      return { success: false };
    }

    // Generar código de autorización temporal (válido por 2 minutos)
    const authCode = uuidv4();
    
    // Actualizar la sesión con los datos del usuario que confirma desde el móvil
    session.userId = user.userId;
    session.username = user.username;
    session.email = user.email;
    session.authCode = authCode;
    session.mobileAccessToken = mobileAccessToken;
    session.mobileRefreshToken = mobileRefreshToken;

    // Guardar los datos del usuario para que la web pueda iniciar sesión
    session.status = 'confirmed';
    this.qrSessions.set(qrId, session);

    console.log('✅ Login QR confirmado:', {
      qrId,
      username: session.username,
      authCode,
      hasRefreshToken: !!mobileRefreshToken,
    });

    return { 
      success: true,
      authCode,
      username: session.username,
      email: session.email,
    };
  }

  async exchangeAuthCode(authCode: string): Promise<{
    success: boolean;
    accessToken?: string;
    refreshToken?: string;
    username?: string;
    email?: string;
  }> {
    // Buscar la sesión por authCode
    let foundSession: QRSession | null = null;
    for (const [qrId, session] of this.qrSessions.entries()) {
      if (session.authCode === authCode && session.status === 'confirmed') {
        foundSession = session;
        break;
      }
    }

    if (!foundSession) {
      console.error('❌ AuthCode no encontrado o sesión no confirmada');
      return { success: false };
    }

    // Verificar que no haya expirado (2 minutos desde la confirmación)
    const twoMinutesAgo = new Date(Date.now() - 2 * 60 * 1000);
    if (foundSession.expiresAt < twoMinutesAgo) {
      console.error('❌ AuthCode expirado');
      return { success: false };
    }

    // El authCode solo puede usarse una vez
    foundSession.authCode = undefined;
    this.qrSessions.set(foundSession.qrId, foundSession);
    
    console.log('✅ AuthCode intercambiado por token:', {
      username: foundSession.username,
      email: foundSession.email,
      hasRefreshToken: !!foundSession.mobileRefreshToken,
    });
    
    return {
      success: true,
      accessToken: foundSession.mobileAccessToken,
      refreshToken: foundSession.mobileRefreshToken,
      username: foundSession.username,
      email: foundSession.email,
    };
  }

  /**
   * Token Exchange: Intercambia el token del móvil por un token del cliente web
   * usando el protocolo Token Exchange de Keycloak
   */
  async tokenExchange(authCode: string): Promise<{
    success: boolean;
    accessToken?: string;
    refreshToken?: string;
    expiresIn?: number;
    username?: string;
    email?: string;
  }> {
    // Buscar la sesión por authCode
    let foundSession: QRSession | null = null;
    for (const [qrId, session] of this.qrSessions.entries()) {
      if (session.authCode === authCode && session.status === 'confirmed') {
        foundSession = session;
        break;
      }
    }

    if (!foundSession) {
      console.error('❌ AuthCode no encontrado o sesión no confirmada');
      return { success: false };
    }

    // Verificar que no haya expirado
    const twoMinutesAgo = new Date(Date.now() - 2 * 60 * 1000);
    if (foundSession.expiresAt < twoMinutesAgo) {
      console.error('❌ AuthCode expirado');
      return { success: false };
    }

    if (!foundSession.mobileAccessToken) {
      console.error('❌ Token del móvil no disponible');
      return { success: false };
    }

    // El authCode solo puede usarse una vez
    foundSession.authCode = undefined;
    this.qrSessions.set(foundSession.qrId, foundSession);

    try {
      console.log('🔄 Iniciando Token Exchange con Keycloak...');
      
      // Llamar al endpoint de Token Exchange de Keycloak
      const keycloakUrl = process.env.KEYCLOAK_URL || 'http://localhost:8080';
      const realm = process.env.KEYCLOAK_REALM || 'login';
      const clientId = process.env.KEYCLOAK_CLIENT_ID || 'app-frontend';
      const clientSecret = process.env.KEYCLOAK_CLIENT_SECRET;
      const mobileClientId = process.env.KEYCLOAK_MOBILE_CLIENT_ID || 'app-movil';

      if (!clientSecret) {
        console.error('❌ KEYCLOAK_CLIENT_SECRET no configurado');
        throw new Error('Client secret no configurado');
      }

      const tokenUrl = `${keycloakUrl}/realms/${realm}/protocol/openid-connect/token`;
      
      const params = new URLSearchParams();
      params.append('grant_type', 'urn:ietf:params:oauth:grant-type:token-exchange');
      params.append('client_id', clientId);
      params.append('client_secret', clientSecret);
      params.append('subject_token', foundSession.mobileAccessToken);
      params.append('subject_token_type', 'urn:ietf:params:oauth:token-type:access_token');
      params.append('requested_token_type', 'urn:ietf:params:oauth:token-type:refresh_token');
      params.append('audience', clientId);
      params.append('subject_issuer', mobileClientId);

      const response = await fetch(tokenUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: params.toString(),
      });

      if (!response.ok) {
        const errorData = await response.text();
        console.error('❌ Error en Token Exchange:', {
          status: response.status,
          error: errorData,
        });
        throw new Error(`Token Exchange falló: ${response.status}`);
      }

      const tokenData = await response.json();
      
      console.log('✅ Token Exchange exitoso:', {
        username: foundSession.username,
        hasAccessToken: !!tokenData.access_token,
        hasRefreshToken: !!tokenData.refresh_token,
        expiresIn: tokenData.expires_in,
      });

      return {
        success: true,
        accessToken: tokenData.access_token,
        refreshToken: tokenData.refresh_token,
        expiresIn: tokenData.expires_in,
        username: foundSession.username,
        email: foundSession.email,
      };
    } catch (error) {
      console.error('❌ Error al ejecutar Token Exchange:', error);
      return { success: false };
    }
  }

  async rejectQRLogin(qrId: string, user: any): Promise<boolean> {
    const session = this.qrSessions.get(qrId);

    if (!session) {
      return false;
    }

    if (session.status !== 'scanned' && session.status !== 'pending') {
      return false;
    }

    // Cualquier usuario autenticado puede rechazar el QR
    session.status = 'rejected';
    this.qrSessions.set(qrId, session);

    return true;
  }

  async deleteQRSession(qrId: string): Promise<void> {
    this.qrSessions.delete(qrId);
  }

  private cleanExpiredSessions(): void {
    const now = new Date();
    const expiredSessions: string[] = [];

    this.qrSessions.forEach((session, qrId) => {
      if (now > session.expiresAt) {
        expiredSessions.push(qrId);
      }
    });

    expiredSessions.forEach((qrId) => {
      this.qrSessions.delete(qrId);
    });

    if (expiredSessions.length > 0) {
      console.log(`🗑️  Limpiadas ${expiredSessions.length} sesiones QR expiradas`);
    }
  }
}
