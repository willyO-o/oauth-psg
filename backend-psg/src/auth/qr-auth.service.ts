import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { v4 as uuidv4 } from 'uuid';

interface QRSession {
  qrId: string;
  userId: string;
  username: string;
  email: string;
  status: 'pending' | 'scanned' | 'confirmed' | 'rejected' | 'expired';
  createdAt: Date;
  expiresAt: Date;
  token?: string;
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

  async generateQRCode(user: any): Promise<{
    qrId: string;
    qrCode: string;
    expiresIn: number;
  }> {
    const qrId = uuidv4();
    const expiresAt = new Date(Date.now() + this.QR_EXPIRATION_TIME);

    const session: QRSession = {
      qrId,
      userId: user.userId,
      username: user.username,
      email: user.email,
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

    if (!session || session.status !== 'pending') {
      return false;
    }

    if (new Date() > session.expiresAt) {
      session.status = 'expired';
      this.qrSessions.set(qrId, session);
      return false;
    }

    session.status = 'scanned';
    this.qrSessions.set(qrId, session);
    return true;
  }

  async confirmQRLogin(qrId: string, user: any): Promise<{
    success: boolean;
    token?: string;
  }> {
    const session = this.qrSessions.get(qrId);

    if (!session) {
      return { success: false };
    }

    if (session.status !== 'scanned' && session.status !== 'pending') {
      return { success: false };
    }

    if (new Date() > session.expiresAt) {
      session.status = 'expired';
      this.qrSessions.set(qrId, session);
      return { success: false };
    }

    // Verificar que el usuario que confirma sea el mismo que generó el QR
    if (session.userId !== user.userId) {
      return { success: false };
    }

    // Generar un token temporal para la sesión web
    const token = this.jwtService.sign({
      sub: session.userId,
      username: session.username,
      email: session.email,
      qrSession: true,
    });

    session.status = 'confirmed';
    session.token = token;
    this.qrSessions.set(qrId, session);

    return { success: true, token };
  }

  async rejectQRLogin(qrId: string, user: any): Promise<boolean> {
    const session = this.qrSessions.get(qrId);

    if (!session) {
      return false;
    }

    if (session.status !== 'scanned' && session.status !== 'pending') {
      return false;
    }

    // Verificar que el usuario que rechaza sea el mismo que generó el QR
    if (session.userId !== user.userId) {
      return false;
    }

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
