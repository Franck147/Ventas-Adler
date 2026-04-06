import { ApplicationConfig } from '@angular/core';
import { provideRouter, withComponentInputBinding, withViewTransitions } from '@angular/router';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { provideAnimations } from '@angular/platform-browser/animations';
import { appRutas } from './app.routes';
import { tokenInterceptor } from './core/interceptors/token.interceptor';

export const appConfig: ApplicationConfig = {
  providers: [
    // Proveedor de rutas con animaciones de transición entre vistas
    provideRouter(
      appRutas,
      withComponentInputBinding(),
      withViewTransitions(),
    ),
    // Cliente HTTP con interceptor de token JWT
    provideHttpClient(
      withInterceptors([tokenInterceptor]),
    ),
    // Animaciones de Angular
    provideAnimations(),
  ],
};
