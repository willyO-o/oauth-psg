import { IsString, IsNotEmpty } from 'class-validator';

export class GenerateQRDto {
  // No necesita campos, usará el token del usuario autenticado
}

export class ConfirmQRDto {
  @IsString()
  @IsNotEmpty()
  qrId: string;
}
