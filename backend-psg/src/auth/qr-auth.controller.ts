import {
  Controller,
  Post,
  Get,
  Param,
  UseGuards,
  Request,
  HttpStatus,
  HttpException,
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
  @UseGuards(JwtAuthGuard)
  async generateQR(@Request() req) {
    const result = await this.qrAuthService.generateQRCode(req.user);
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

  @Post('scan/:qrId')
  async scanQR(@Param('qrId') qrId: string) {
    const success = await this.qrAuthService.markAsScanned(qrId);

    if (!success) {
      throw new HttpException(
        'Código QR inválido o expirado',
        HttpStatus.BAD_REQUEST,
      );
    }

    // Notificar al móvil que el QR fue escaneado
    this.qrAuthGateway.notifyQRScanned(qrId);

    return { success: true, message: 'QR escaneado correctamente' };
  }

  @Post('confirm/:qrId')
  @UseGuards(JwtAuthGuard)
  async confirmQR(@Param('qrId') qrId: string, @Request() req) {
    const result = await this.qrAuthService.confirmQRLogin(qrId, req.user);

    if (!result.success) {
      throw new HttpException(
        'No se pudo confirmar el login QR',
        HttpStatus.BAD_REQUEST,
      );
    }

    // Notificar al móvil y a la web que el QR fue confirmado
    this.qrAuthGateway.notifyQRConfirmed(qrId, result.token);

    return { success: true, token: result.token };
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
}
