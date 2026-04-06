import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';

/**
 * Rutas raíz de la aplicación.
 * - /login      → Pantalla de inicio de sesión (pública)
 * - /dashboard  → Panel principal (protegido por authGuard)
 * - /           → Redirecciona a /dashboard
 */
export const appRutas: Routes = [
  {
    path: '',
    redirectTo: 'dashboard',
    pathMatch: 'full',
  },
  {
    path: 'login',
    loadComponent: () =>
      import('./features/auth/login/login.component').then(
        (m) => m.LoginComponent,
      ),
    title: 'Iniciar Sesión - Sistema de Ventas',
  },
  {
    path: 'dashboard',
    canActivate: [authGuard],
    loadChildren: () =>
      import('./dashboard.routes').then((m) => m.dashboardRutas),
  },
  {
    path: '**',
    redirectTo: 'dashboard',
  },
];
