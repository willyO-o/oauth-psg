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
}

@Injectable()
export class QrAuthService {
  private qrSessions: Map<string, QRSession> = new Map();
  private readonly QR_EXPIRATION_TIME = 5 * 60 * 1000; // 5 minutos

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

    if (session.status !== 'pending') {
      console.error('❌ QR no está en estado pending:', {
        qrId,
        status: session.status,
      });
      return false;
    }

    if (new Date() > session.expiresAt) {
      console.error('❌ QR expirado:', {
        qrId,
        expiresAt: session.expiresAt,
      });
      session.status = 'expired';
      this.qrSessions.set(qrId, session);
      return false;
    }

    session.status = 'scanned';
    this.qrSessions.set(qrId, session);
    console.log('✅ QR marcado como escaneado:', qrId);
    return true;
  }

  async confirmQRLogin(qrId: string, user: any, mobileAccessToken: string): Promise<{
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

    // Guardar los datos del usuario para que la web pueda iniciar sesión
    // La web usará estos datos para mostrar el usuario y luego redirigir a Keycloak
    session.status = 'confirmed';
    this.qrSessions.set(qrId, session);

    console.log('✅ Login QR confirmado:', {
      qrId,
      username: session.username,
      authCode,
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
      return { success: false };
    }

    // Verificar que no haya expirado (2 minutos desde la confirmación)
    const twoMinutesAgo = new Date(Date.now() - 2 * 60 * 1000);
    if (foundSession.expiresAt < twoMinutesAgo) {
      return { success: false };
    }

    // El authCode solo puede usarse una vez
    foundSession.authCode = undefined;
    
    return {
      success: true,
      accessToken: foundSession.mobileAccessToken,
      username: foundSession.username,
      email: foundSession.email,
    };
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
