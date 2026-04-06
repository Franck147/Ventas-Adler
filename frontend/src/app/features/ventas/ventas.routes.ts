import { Routes } from '@angular/router';

/**
 * Rutas del módulo Ventas.
 * Base: /dashboard/ventas
 */
export const ventasRutas: Routes = [
  { path: '', redirectTo: 'historial', pathMatch: 'full' },
  {
    path: 'historial',
    loadComponent: () =>
      import('./historial-ventas/historial-ventas.component').then(
        (m) => m.HistorialVentasComponent,
      ),
    title: 'Historial de Ventas',
  },
  {
    path: 'punto-de-venta',
    loadComponent: () =>
      import('./punto-de-venta/punto-de-venta.component').then(
        (m) => m.PuntoDeVentaComponent,
      ),
    title: 'Punto de Venta (POS)',
  },
  {
    path: 'nueva',
    redirectTo: 'punto-de-venta',
    pathMatch: 'full',
  },
];
