import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { AuthService } from '../services/auth.service';
import { Router } from '@angular/router';

/**
 * Interceptor funcional que agrega el token JWT a cada solicitud HTTP.
 * Si el servidor responde con 401 (no autorizado), cierra la sesión automáticamente.
 */
export const tokenInterceptor: HttpInterceptorFn = (solicitud, siguiente) => {
  const authService = inject(AuthService);
  const router = inject(Router);
  const token = authService.obtenerToken();

  // Clonar la solicitud e inyectar el header de autorización
  if (token) {
    solicitud = solicitud.clone({
      setHeaders: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });
  }

  return siguiente(solicitud).pipe(
    catchError((error: HttpErrorResponse) => {
      if (error.status === 401) {
        // Token expirado o inválido → redirigir al login
        localStorage.clear();
        router.navigate(['/login']);
      }
      return throwError(() => error);
    }),
  );
};
