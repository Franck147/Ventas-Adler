import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { CommonModule } from '@angular/common';
import { SidebarService } from '../../core/services/sidebar.service';

interface ElementoMenu {
  etiqueta: string;
  icono: string;
  ruta: string;
}

interface SeccionMenu {
  id: 'inventario' | 'compras' | 'ventas' | 'admin' | 'reportes';
  etiqueta: string;
  icono: string;
  elementos: ElementoMenu[];
}

/**
 * Componente Sidebar lateral.
 * Muestra la navegación principal del dashboard con submenús colapsables.
 * El estado se gestiona con Signals a través de SidebarService.
 */
@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive],
  templateUrl: './sidebar.component.html',
  styleUrl: './sidebar.component.scss',
})
export class SidebarComponent {
  readonly sidebarService = inject(SidebarService);

  readonly secciones: SeccionMenu[] = [
    {
      id: 'inventario',
      etiqueta: 'Inventario',
      icono: 'inventory_2',
      elementos: [
        { etiqueta: 'Productos', icono: 'category', ruta: '/dashboard/inventario/productos' },
        { etiqueta: 'Categorías', icono: 'label', ruta: '/dashboard/inventario/categorias' },
        { etiqueta: 'Kardex', icono: 'swap_vert', ruta: '/dashboard/inventario/kardex' },
      ],
    },
    {
      id: 'compras',
      etiqueta: 'Compras',
      icono: 'shopping_cart',
      elementos: [
        { etiqueta: 'Proveedores', icono: 'local_shipping', ruta: '/dashboard/compras/proveedores' },
        { etiqueta: 'Historial', icono: 'receipt_long', ruta: '/dashboard/compras/historial' },
        { etiqueta: 'Nueva Compra', icono: 'add_shopping_cart', ruta: '/dashboard/compras/nueva-compra' },
      ],
    },
    {
      id: 'ventas',
      etiqueta: 'Ventas',
      icono: 'point_of_sale',
      elementos: [
        { etiqueta: 'Historial', icono: 'receipt', ruta: '/dashboard/ventas/historial' },
        { etiqueta: 'Punto de Venta', icono: 'sell', ruta: '/dashboard/ventas/punto-de-venta' },
      ],
    },
    {
      id: 'admin',
      etiqueta: 'Administración',
      icono: 'manage_accounts',
      elementos: [
        { etiqueta: 'Usuarios', icono: 'people', ruta: '/dashboard/admin/usuarios' },
        { etiqueta: 'Roles', icono: 'verified_user', ruta: '/dashboard/admin/roles' },
      ],
    },
    {
      id: 'reportes',
      etiqueta: 'Reportes',
      icono: 'bar_chart',
      elementos: [
        { etiqueta: 'General', icono: 'dashboard', ruta: '/dashboard/reportes/general' },
      ],
    },
  ];

  toggleSeccion(id: 'inventario' | 'compras' | 'ventas' | 'admin' | 'reportes'): void {
    if (this.sidebarService.colapsado()) {
      // Al estar colapsado expandir el sidebar antes de abrir submenú
      this.sidebarService.toggleSidebar();
      setTimeout(() => this.sidebarService.abrirSubMenuExclusivo(id), 300);
    } else {
      this.sidebarService.toggleSubMenu(id);
    }
  }

  estaActivo(id: string): boolean {
    return this.sidebarService.estaAbierto(id as any);
  }
}
