import { Routes } from '@angular/router';

/**
 * Rutas del panel de administración (Dashboard).
 * Todas las rutas se cargan de forma diferida (Lazy Loading)
 * usando loadComponent o loadChildren para optimizar el rendimiento.
 *
 * Estructura:
 *  /dashboard                    → Layout principal con Sidebar
 *  /dashboard/inventario         → Módulo de Inventario
 *  /dashboard/compras            → Módulo de Compras
 *  /dashboard/ventas             → Módulo de Ventas
 *  /dashboard/admin              → Módulo de Administración
 *  /dashboard/reportes           → Módulo de Reportes
 */
export const dashboardRutas: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./layout/dashboard-layout/dashboard-layout.component').then(
        (m) => m.DashboardLayoutComponent,
      ),
    children: [
      // Redirección por defecto al dashboard de reportes
      {
        path: '',
        redirectTo: 'reportes/general',
        pathMatch: 'full',
      },

      // ================================================
      // INVENTARIO  →  /dashboard/inventario
      // ================================================
      {
        path: 'inventario',
        loadChildren: () =>
          import('./features/inventario/inventario.routes').then(
            (m) => m.inventarioRutas,
          ),
      },

      // ================================================
      // COMPRAS  →  /dashboard/compras
      // ================================================
      {
        path: 'compras',
        loadChildren: () =>
          import('./features/compras/compras.routes').then(
            (m) => m.comprasRutas,
          ),
      },

      // ================================================
      // VENTAS  →  /dashboard/ventas
      // ================================================
      {
        path: 'ventas',
        loadChildren: () =>
          import('./features/ventas/ventas.routes').then(
            (m) => m.ventasRutas,
          ),
      },

      // ================================================
      // ADMINISTRACIÓN  →  /dashboard/admin
      // ================================================
      {
        path: 'admin',
        loadChildren: () =>
          import('./features/admin/admin.routes').then(
            (m) => m.adminRutas,
          ),
      },

      // ================================================
      // REPORTES  →  /dashboard/reportes
      // ================================================
      {
        path: 'reportes',
        loadChildren: () =>
          import('./features/reportes/reportes.routes').then(
            (m) => m.reportesRutas,
          ),
      },
    ],
  },
];
