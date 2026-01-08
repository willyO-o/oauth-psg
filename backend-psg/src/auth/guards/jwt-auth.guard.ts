import { Injectable, ExecutionContext, UnauthorizedException } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { Observable } from 'rxjs';

@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {
  canActivate(
    context: ExecutionContext,
  ): boolean | Promise<boolean> | Observable<boolean> {
    const request = context.switchToHttp().getRequest();
    console.log(`🔒 Validando acceso a: ${request.method} ${request.url}`);
    
    return super.canActivate(context);
  }

  handleRequest(err: any, user: any, info: any) {
    if (err || !user) {
      console.error('❌ Error de autenticación:', err?.message || info?.message || 'Token inválido');
      throw err || new UnauthorizedException('No autorizado');
    }
    
    console.log('✅ Usuario autenticado:', user.username);
    return user;
  }
}
