import { Routes } from '@angular/router';

/**
 * Rutas del módulo Inventario.
 * Base: /dashboard/inventario
 */
export const inventarioRutas: Routes = [
  { path: '', redirectTo: 'productos', pathMatch: 'full' },

  // ── Productos ──────────────────────────────
  {
    path: 'productos',
    loadComponent: () =>
      import('./productos/lista-productos/lista-productos.component').then(
        (m) => m.ListaProductosComponent,
      ),
    title: 'Productos - Inventario',
  },
  {
    path: 'productos/nuevo',
    loadComponent: () =>
      import('./productos/formulario-producto/formulario-producto.component').then(
        (m) => m.FormularioProductoComponent,
      ),
    title: 'Nuevo Producto',
  },
  {
    path: 'productos/editar/:id',
    loadComponent: () =>
      import('./productos/formulario-producto/formulario-producto.component').then(
        (m) => m.FormularioProductoComponent,
      ),
    title: 'Editar Producto',
  },

  // ── Categorías ─────────────────────────────
  {
    path: 'categorias',
    loadComponent: () =>
      import('./categorias/lista-categorias/lista-categorias.component').then(
        (m) => m.ListaCategoriasComponent,
      ),
    title: 'Categorías - Inventario',
  },
  {
    path: 'categorias/nuevo',
    loadComponent: () =>
      import('./categorias/formulario-categoria/formulario-categoria.component').then(
        (m) => m.FormularioCategoriaComponent,
      ),
    title: 'Nueva Categoría',
  },
  {
    path: 'categorias/editar/:id',
    loadComponent: () =>
      import('./categorias/formulario-categoria/formulario-categoria.component').then(
        (m) => m.FormularioCategoriaComponent,
      ),
    title: 'Editar Categoría',
  },

  // ── Kardex ─────────────────────────────────
  {
    path: 'kardex',
    loadComponent: () =>
      import('./kardex/historial-kardex/historial-kardex.component').then(
        (m) => m.HistorialKardexComponent,
      ),
    title: 'Kardex - Inventario',
  },
  {
    path: 'kardex/producto/:id',
    loadComponent: () =>
      import('./kardex/movimientos-producto/movimientos-producto.component').then(
        (m) => m.MovimientosProductoComponent,
      ),
    title: 'Movimientos del Producto',
  },
];
