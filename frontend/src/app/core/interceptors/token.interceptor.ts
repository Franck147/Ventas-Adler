import { HttpInterceptorFn, HttpErrorResponse, HttpRequest, HttpHandlerFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, switchMap, throwError } from 'rxjs';
import { AuthService } from '../services/auth.service';
import { Router } from '@angular/router';

/** Agrega el Bearer token a una solicitud */
function agregarToken(solicitud: HttpRequest<any>, token: string): HttpRequest<any> {
  return solicitud.clone({
    setHeaders: { Authorization: `Bearer ${token}` },
  });
}

/**
 * Interceptor que inyecta el JWT en cada petición y auto-refresca el token
 * cuando el backend responde 401 (token expirado).
 */
export const tokenInterceptor: HttpInterceptorFn = (solicitud, siguiente) => {
  const authService = inject(AuthService);
  const router = inject(Router);
  const token = authService.obtenerToken();

  if (token) {
    solicitud = agregarToken(solicitud, token);
  }

  return siguiente(solicitud).pipe(
    catchError((error: HttpErrorResponse) => {
      // Solo intentar refrescar en 401 y si NO es la propia petición de refresh/login
      const esRutaAuth = solicitud.url.includes('/auth/');
      if (error.status === 401 && !esRutaAuth) {
        const refresh$ = authService.refrescarToken();
        if (refresh$) {
          return refresh$.pipe(
            switchMap(() => {
              // Reintentar la solicitud original con el nuevo token
              const nuevoToken = authService.obtenerToken()!;
              return siguiente(agregarToken(solicitud, nuevoToken));
            }),
            catchError(() => {
              // Si el refresh también falla → cerrar sesión
              authService.cerrarSesion();
              return throwError(() => error);
            }),
          );
        }
      }

      if (error.status === 401) {
        authService.cerrarSesion();
      }

      return throwError(() => error);
    }),
  );
};
