import { Module } from '@nestjs/common';
import { PassportModule } from '@nestjs/passport';
import { JwtModule } from '@nestjs/jwt';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { KeycloakStrategy } from './strategies/keycloak.strategy';
import { QrAuthController } from './qr-auth.controller';
import { QrAuthService } from './qr-auth.service';
import { QrAuthGateway } from './qr-auth.gateway';

@Module({
  imports: [
    PassportModule.register({ defaultStrategy: 'jwt' }),
    ConfigModule,
    JwtModule.registerAsync({
      imports: [ConfigModule],
      useFactory: async (configService: ConfigService) => ({
        secret: configService.get('JWT_SECRET', 'your-secret-key'),
        signOptions: { expiresIn: '1h' },
      }),
      inject: [ConfigService],
    }),
  ],
  providers: [KeycloakStrategy, QrAuthService, QrAuthGateway],
  controllers: [QrAuthController],
  exports: [PassportModule, QrAuthService],
})
export class AuthModule {}
