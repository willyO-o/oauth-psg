import {
  Controller,
  Post,
  Get,
  Param,
  UseGuards,
  Request,
  HttpStatus,
  HttpException,
  Headers,
  Body,
} from '@nestjs/common';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { QrAuthService } from './qr-auth.service';
import { QrAuthGateway } from './qr-auth.gateway';

@Controller('auth/qr')
export class QrAuthController {
  constructor(
    private readonly qrAuthService: QrAuthService,
    private readonly qrAuthGateway: QrAuthGateway,
  ) {}

  @Post('generate')
  async generateQR() {
    // Generar QR sin usuario, la web aún no está autenticada
    const result = await this.qrAuthService.generateQRCode(null);
    return result;
  }

  @Get('status/:qrId')
  async getQRStatus(@Param('qrId') qrId: string) {
    const session = await this.qrAuthService.getQRStatus(qrId);

    if (!session) {
      throw new HttpException('Sesión QR no encontrada', HttpStatus.NOT_FOUND);
    }

    return {
      qrId: session.qrId,
      status: session.status,
      expiresAt: session.expiresAt,
    };
  }

  // Este endpoint NO requiere autenticación - lo llama la app móvil al escanear
  @Post('scan/:qrId')
  @UseGuards(JwtAuthGuard)
  async scanQR(@Param('qrId') qrId: string, @Request() req) {
    console.log('📱 App móvil escaneando QR:', qrId);
    console.log('👤 Usuario autenticado:', req.user?.username);
    
    const success = await this.qrAuthService.markAsScanned(qrId);

    if (!success) {
      throw new HttpException(
        'Código QR inválido o expirado',
        HttpStatus.BAD_REQUEST,
      );
    }

    // Notificar a la web que el QR fue escaneado
    this.qrAuthGateway.notifyQRScanned(qrId);

    return { success: true, message: 'QR escaneado correctamente' };
  }

  // Este endpoint SÍ requiere autenticación - lo llama la app móvil con token válido
  @Post('confirm/:qrId')
  @UseGuards(JwtAuthGuard)
  async confirmQR(
    @Param('qrId') qrId: string,
    @Request() req,
    @Headers('authorization') authHeader: string,
    @Body('refreshToken') refreshToken?: string,
  ) {
    console.log('✅ App móvil confirmando QR:', qrId);
    console.log('👤 Usuario confirmando:', req.user?.username);
    
    // Extraer el access token del header
    const mobileAccessToken = authHeader?.replace('Bearer ', '');
    
    if (!mobileAccessToken) {
      throw new HttpException(
        'Token de acceso no proporcionado',
        HttpStatus.UNAUTHORIZED,
      );
    }
    
    const result = await this.qrAuthService.confirmQRLogin(
      qrId,
      req.user,
      mobileAccessToken,
      refreshToken,
    );

    if (!result.success) {
      throw new HttpException(
        'No se pudo confirmar el login QR',
        HttpStatus.BAD_REQUEST,
      );
    }

    // Notificar a la web que el QR fue confirmado con authCode
    this.qrAuthGateway.notifyQRConfirmed(qrId, { 
      authCode: result.authCode,
      username: result.username, 
      email: result.email 
    });

    console.log('✅ Login QR confirmado exitosamente para:', result.username);

    return { 
      success: true,
      authCode: result.authCode, 
      username: result.username, 
      email: result.email 
    };
  }

  @Post('reject/:qrId')
  @UseGuards(JwtAuthGuard)
  async rejectQR(@Param('qrId') qrId: string, @Request() req) {
    const success = await this.qrAuthService.rejectQRLogin(qrId, req.user);

    if (!success) {
      throw new HttpException(
        'No se pudo rechazar el login QR',
        HttpStatus.BAD_REQUEST,
      );
    }

    // Notificar al móvil y a la web que el QR fue rechazado
    this.qrAuthGateway.notifyQRRejected(qrId);

    return { success: true, message: 'Login QR rechazado' };
  }
  @Post('exchange')
  async exchangeAuthCode(@Body('authCode') authCode: string) {
    if (!authCode) {
      throw new HttpException(
        'authCode es requerido',
        HttpStatus.BAD_REQUEST,
      );
    }

    console.log('🔄 Intercambiando authCode por token...');
    const result = await this.qrAuthService.exchangeAuthCode(authCode);

    if (!result.success) {
      throw new HttpException(
        'Código de autorización inválido o expirado',
        HttpStatus.UNAUTHORIZED,
      );
    }

    console.log('✅ Token intercambiado exitosamente para:', result.username);

    return {
      success: true,
      accessToken: result.accessToken,
      refreshToken: result.refreshToken,
      username: result.username,
      email: result.email,
    };
  }

  @Post('token-exchange')
  async tokenExchange(@Body('authCode') authCode: string) {
    if (!authCode) {
      throw new HttpException(
        'authCode es requerido',
        HttpStatus.BAD_REQUEST,
      );
    }

    console.log('🔄 Iniciando Token Exchange con Keycloak...');
    const result = await this.qrAuthService.tokenExchange(authCode);

    if (!result.success) {
      throw new HttpException(
        'Token Exchange falló: Código de autorización inválido o expirado',
        HttpStatus.UNAUTHORIZED,
      );
    }

    console.log('✅ Token Exchange exitoso para:', result.username);

    return {
      success: true,
      accessToken: result.accessToken,
      refreshToken: result.refreshToken,
      expiresIn: result.expiresIn,
      username: result.username,
      email: result.email,
    };
  }
}