import { Injectable, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { tap } from 'rxjs/operators';
import { environment } from '../../../environments/environment';

export interface Usuario {
  id: string;
  nombre: string;
  correo: string;
  rol?: string;
}

export interface RespuestaLogin {
  datos: {
    token: string;
    tokenActualizacion: string;
    usuario: Usuario;
  };
}

/** Claves para almacenar sesión en localStorage */
const CLAVE_TOKEN = 'sv_token';
const CLAVE_REFRESH = 'sv_refresh';
const CLAVE_USUARIO = 'sv_usuario';

/**
 * Servicio de autenticación usando Signals de Angular.
 * Gestiona el estado de la sesión del usuario.
 */
@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly _usuarioActual = signal<Usuario | null>(
    this.cargarUsuarioGuardado(),
  );

  // ── Señales públicas de solo lectura ──
  readonly usuarioActual = this._usuarioActual.asReadonly();
  readonly estaAutenticado = computed(() => !!this._usuarioActual());

  constructor(
    private http: HttpClient,
    private router: Router,
  ) {}

  /** Inicia sesión con correo y contraseña */
  iniciarSesion(correo: string, contrasena: string) {
    return this.http
      .post<RespuestaLogin>(`${environment.apiUrl}/auth/iniciar-sesion`, {
        correo,
        contrasena,
      })
      .pipe(
        tap((respuesta) => {
          const { token, tokenActualizacion, usuario } = respuesta.datos;
          localStorage.setItem(CLAVE_TOKEN, token);
          localStorage.setItem(CLAVE_REFRESH, tokenActualizacion);
          localStorage.setItem(CLAVE_USUARIO, JSON.stringify(usuario));
          this._usuarioActual.set(usuario);
        }),
      );
  }

  /** Cierra la sesión y limpia el estado */
  cerrarSesion(): void {
    this.http
      .post(`${environment.apiUrl}/auth/cerrar-sesion`, {})
      .subscribe({ error: () => {} });

    localStorage.removeItem(CLAVE_TOKEN);
    localStorage.removeItem(CLAVE_REFRESH);
    localStorage.removeItem(CLAVE_USUARIO);
    this._usuarioActual.set(null);
    this.router.navigate(['/login']);
  }

  /** Obtiene el token JWT almacenado */
  obtenerToken(): string | null {
    return localStorage.getItem(CLAVE_TOKEN);
  }

  /** Obtiene el refresh token almacenado */
  obtenerRefreshToken(): string | null {
    return localStorage.getItem(CLAVE_REFRESH);
  }

  /** Actualiza el access token usando el refresh token de Supabase */
  refrescarToken() {
    const refreshToken = this.obtenerRefreshToken();
    if (!refreshToken) return null;
    return this.http
      .post<RespuestaLogin>(`${environment.apiUrl}/auth/refrescar`, { refreshToken })
      .pipe(
        tap((respuesta) => {
          const { token, tokenActualizacion } = respuesta.datos;
          localStorage.setItem(CLAVE_TOKEN, token);
          localStorage.setItem(CLAVE_REFRESH, tokenActualizacion);
        }),
      );
  }

  private cargarUsuarioGuardado(): Usuario | null {
    try {
      const datos = localStorage.getItem(CLAVE_USUARIO);
      return datos ? JSON.parse(datos) : null;
    } catch {
      return null;
    }
  }
}
