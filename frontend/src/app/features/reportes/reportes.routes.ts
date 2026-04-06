import { Routes } from '@angular/router';

/**
 * Rutas del módulo Reportes.
 * Base: /dashboard/reportes
 */
export const reportesRutas: Routes = [
  { path: '', redirectTo: 'general', pathMatch: 'full' },
  {
    path: 'general',
    loadComponent: () =>
      import('./dashboard-reportes/dashboard-reportes.component').then(
        (m) => m.DashboardReportesComponent,
      ),
    title: 'Reportes - Dashboard General',
  },
];
