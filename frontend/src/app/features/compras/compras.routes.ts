import { Routes } from '@angular/router';

/**
 * Rutas del módulo Compras.
 * Base: /dashboard/compras
 */
export const comprasRutas: Routes = [
  { path: '', redirectTo: 'historial', pathMatch: 'full' },

  // Proveedores
  {
    path: 'proveedores',
    loadComponent: () =>
      import('./proveedores/lista-proveedores/lista-proveedores.component').then(
        (m) => m.ListaProveedoresComponent,
      ),
    title: 'Proveedores',
  },
  {
    path: 'proveedores/nuevo',
    loadComponent: () =>
      import('./proveedores/formulario-proveedor/formulario-proveedor.component').then(
        (m) => m.FormularioProveedorComponent,
      ),
    title: 'Nuevo Proveedor',
  },
  {
    path: 'proveedores/editar/:id',
    loadComponent: () =>
      import('./proveedores/formulario-proveedor/formulario-proveedor.component').then(
        (m) => m.FormularioProveedorComponent,
      ),
    title: 'Editar Proveedor',
  },

  // Historial de compras
  {
    path: 'historial',
    loadComponent: () =>
      import('./historial-compras/historial-compras.component').then(
        (m) => m.HistorialComprasComponent,
      ),
    title: 'Historial de Compras',
  },

  // Nueva compra (ingreso de stock)
  {
    path: 'nueva-compra',
    loadComponent: () =>
      import('./nueva-compra/nueva-compra.component').then(
        (m) => m.NuevaCompraComponent,
      ),
    title: 'Nueva Compra',
  },
];
