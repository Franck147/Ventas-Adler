import { Injectable, UnauthorizedException, BadRequestException } from '@nestjs/common';
import { SupabaseConfig } from '../../config/supabase.config';
import { IniciarSesionDto } from './dto/iniciar-sesion.dto';
import { RegistrarseDto } from './dto/registrarse.dto';

@Injectable()
export class AuthService {
  constructor(private readonly supabaseConfig: SupabaseConfig) {}

  async registrar(registrarseDto: RegistrarseDto) {
    const { correo, contrasena, nombre } = registrarseDto;
    const supabase = this.supabaseConfig.obtenerClienteAdmin();

    const { data, error } = await supabase.auth.admin.createUser({
      email: correo,
      password: contrasena,
      user_metadata: { nombre },
      email_confirm: true,
    });

    if (error) {
      throw new BadRequestException(`Error al registrar usuario: ${error.message}`);
    }

    return {
      mensaje: 'Usuario registrado exitosamente',
      usuario: { id: data.user.id, correo: data.user.email },
    };
  }

  async iniciarSesion(iniciarSesionDto: IniciarSesionDto) {
    const { correo, contrasena } = iniciarSesionDto;
    const supabase = this.supabaseConfig.obtenerCliente();

    const { data, error } = await supabase.auth.signInWithPassword({
      email: correo,
      password: contrasena,
    });

    if (error) {
      throw new UnauthorizedException('Credenciales incorrectas');
    }

    return {
      token: data.session.access_token,
      tokenActualizacion: data.session.refresh_token,
      usuario: {
        id: data.user.id,
        correo: data.user.email,
        nombre: data.user.user_metadata?.nombre,
      },
    };
  }

  async cerrarSesion() {
    const supabase = this.supabaseConfig.obtenerCliente();
    await supabase.auth.signOut();
    return { mensaje: 'Sesión cerrada exitosamente' };
  }

  async refrescarToken(refreshToken: string) {
    const supabase = this.supabaseConfig.obtenerCliente();
    const { data, error } = await supabase.auth.refreshSession({ refresh_token: refreshToken });

    if (error || !data.session) {
      throw new UnauthorizedException('Refresh token inválido o expirado');
    }

    return {
      token: data.session.access_token,
      tokenActualizacion: data.session.refresh_token,
      usuario: {
        id: data.user.id,
        correo: data.user.email,
        nombre: data.user.user_metadata?.nombre,
      },
    };
  }
}
