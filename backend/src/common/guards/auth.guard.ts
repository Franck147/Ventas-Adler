import {
  Injectable,
  CanActivate,
  ExecutionContext,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createClient } from '@supabase/supabase-js';

/**
 * Guard de autenticación que valida el token JWT de Supabase.
 * Protege las rutas que requieren autenticación.
 */
@Injectable()
export class AuthGuard implements CanActivate {
  constructor(private configService: ConfigService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const solicitud = context.switchToHttp().getRequest();
    const token = this.extraerToken(solicitud);

    if (!token) {
      throw new UnauthorizedException('Token de autenticación no proporcionado');
    }

    try {
      const supabase = createClient(
        this.configService.get('SUPABASE_URL'),
        this.configService.get('SUPABASE_ANON_KEY'),
      );

      const { data, error } = await supabase.auth.getUser(token);

      if (error || !data.user) {
        throw new UnauthorizedException('Token inválido o expirado');
      }

      // Adjuntar usuario a la solicitud para uso posterior
      solicitud['usuario'] = data.user;
      return true;
    } catch {
      throw new UnauthorizedException('Error al verificar el token');
    }
  }

  private extraerToken(solicitud: any): string | null {
    const [tipo, token] = solicitud.headers.authorization?.split(' ') ?? [];
    return tipo === 'Bearer' ? token : null;
  }
}
