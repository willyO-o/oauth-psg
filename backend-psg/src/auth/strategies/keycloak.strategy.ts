import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { Strategy, ExtractJwt } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';
import { passportJwtSecret } from 'jwks-rsa';

@Injectable()
export class KeycloakStrategy extends PassportStrategy(Strategy, 'jwt') {
  constructor(private configService: ConfigService) {
    const keycloakUrl = configService.get('KEYCLOAK_URL');
    const realm = configService.get('KEYCLOAK_REALM');
    
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      // No especificar audience permite que cualquier token válido sea aceptado
      // Si necesitas validar audience, descomenta la siguiente línea:
      // audience: 'account', // o el audience específico de tu configuración
      issuer: `${keycloakUrl}/realms/${realm}`,
      algorithms: ['RS256'],
      secretOrKeyProvider: passportJwtSecret({
        cache: true,
        rateLimit: true,
        jwksRequestsPerMinute: 5,
        jwksUri: `${keycloakUrl}/realms/${realm}/protocol/openid-connect/certs`,
      }),
    });
    
    console.log('🔑 Keycloak Strategy configurada:');
    console.log(`   Issuer: ${keycloakUrl}/realms/${realm}`);
    console.log(`   JWKS URI: ${keycloakUrl}/realms/${realm}/protocol/openid-connect/certs`);
  }

  async validate(payload: any) {
    if (!payload) {
      throw new UnauthorizedException('Token inválido');
    }

    console.log('✅ Token validado correctamente');
    console.log('   Usuario:', payload.preferred_username);
    console.log('   Roles:', payload.realm_access?.roles || []);
    
    const clientId = this.configService.get('KEYCLOAK_CLIENT_ID');
    
    return {
      userId: payload.sub,
      username: payload.preferred_username,
      email: payload.email,
      name: payload.name,
      roles: payload.realm_access?.roles || [],
      clientRoles: payload.resource_access?.[clientId]?.roles || [],
      payload: payload, // Incluir el payload completo para debugging
    };
  }
}
