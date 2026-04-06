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
  template: `
    <aside class="sidebar" [class.sidebar--colapsado]="sidebarService.colapsado()">

      <!-- Marca / Logo -->
      <div class="sidebar__marca">
        <div class="sidebar__logo">
          <span class="material-icons-round">storefront</span>
        </div>
        @if (!sidebarService.colapsado()) {
          <div class="sidebar__marca-texto">
            <span class="sidebar__titulo">SistemaVentas</span>
            <span class="sidebar__subtitulo">Panel Admin</span>
          </div>
        }
      </div>

      <!-- Navegación principal -->
      <nav class="sidebar__nav">
        @for (seccion of secciones; track seccion.id) {
          <div class="sidebar__seccion">

            <!-- Botón de sección (abre/cierra submenú) -->
            <button
              class="sidebar__item sidebar__item--seccion"
              [class.sidebar__item--activo]="estaActivo(seccion.id)"
              (click)="toggleSeccion(seccion.id)"
              [title]="sidebarService.colapsado() ? seccion.etiqueta : ''"
            >
              <span class="material-icons-round sidebar__icono">{{ seccion.icono }}</span>
              @if (!sidebarService.colapsado()) {
                <span class="sidebar__etiqueta">{{ seccion.etiqueta }}</span>
                <span
                  class="material-icons-round sidebar__flecha"
                  [class.sidebar__flecha--abierta]="sidebarService.estaAbierto(seccion.id)"
                >
                  expand_more
                </span>
              }
            </button>

            <!-- Submenú desplegable -->
            @if (!sidebarService.colapsado()) {
              <div
                class="sidebar__submenu"
                [class.sidebar__submenu--abierto]="sidebarService.estaAbierto(seccion.id)"
              >
                @for (elemento of seccion.elementos; track elemento.ruta) {
                  <a
                    [routerLink]="elemento.ruta"
                    routerLinkActive="sidebar__subitem--activo"
                    class="sidebar__subitem"
                    [title]="elemento.etiqueta"
                  >
                    <span class="sidebar__subitem-punto"></span>
                    {{ elemento.etiqueta }}
                  </a>
                }
              </div>
            }

          </div>
        }
      </nav>

      <!-- Pie del sidebar -->
      <div class="sidebar__pie">
        <div class="sidebar__divisor"></div>
        <button
          class="sidebar__item sidebar__item--pie"
          (click)="sidebarService.toggleSidebar()"
          [title]="sidebarService.colapsado() ? 'Expandir menú' : 'Colapsar menú'"
        >
          <span class="material-icons-round sidebar__icono">
            {{ sidebarService.colapsado() ? 'chevron_right' : 'chevron_left' }}
          </span>
          @if (!sidebarService.colapsado()) {
            <span class="sidebar__etiqueta">Colapsar menú</span>
          }
        </button>
      </div>

    </aside>
  `,
  styles: [`
    :host { display: block; height: 100%; }

    .sidebar {
      width: var(--sidebar-ancho);
      height: 100%;
      background: var(--sidebar-bg);
      display: flex;
      flex-direction: column;
      transition: width var(--transicion-lenta);
      overflow: hidden;
      position: relative;

      &--colapsado { width: var(--sidebar-ancho-colapsado); }
    }

    /* ── Marca ── */
    .sidebar__marca {
      display: flex;
      align-items: center;
      gap: 0.875rem;
      padding: 1.25rem 1.125rem;
      border-bottom: 1px solid var(--sidebar-borde);
      min-height: 72px;
      flex-shrink: 0;
    }

    .sidebar__logo {
      width: 40px;
      height: 40px;
      background: linear-gradient(135deg, var(--color-primario), #818cf8);
      border-radius: 10px;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
      box-shadow: 0 4px 12px rgba(99, 102, 241, 0.4);
      .material-icons-round { font-size: 22px; color: white; }
    }

    .sidebar__marca-texto {
      display: flex;
      flex-direction: column;
      overflow: hidden;
    }

    .sidebar__titulo {
      font-size: 0.9375rem;
      font-weight: 700;
      color: #e2e8f0;
      white-space: nowrap;
      letter-spacing: -0.01em;
    }

    .sidebar__subtitulo {
      font-size: 0.6875rem;
      color: var(--sidebar-texto);
      white-space: nowrap;
      text-transform: uppercase;
      letter-spacing: 0.06em;
    }

    /* ── Navegación ── */
    .sidebar__nav {
      flex: 1;
      overflow-y: auto;
      overflow-x: hidden;
      padding: 0.75rem 0;
      scrollbar-width: thin;
      scrollbar-color: rgba(148,163,184,0.15) transparent;

      &::-webkit-scrollbar { width: 4px; }
      &::-webkit-scrollbar-thumb { background: rgba(148,163,184,0.15); border-radius: 2px; }
    }

    .sidebar__seccion {
      margin-bottom: 0.125rem;
    }

    /* ── Ítem base ── */
    .sidebar__item {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      width: 100%;
      padding: 0.625rem 1.125rem;
      border: none;
      background: transparent;
      cursor: pointer;
      color: var(--sidebar-texto);
      text-align: left;
      transition: all var(--transicion);
      border-radius: 0;
      position: relative;
      min-height: 44px;

      &:hover {
        background: var(--sidebar-bg-hover);
        color: var(--sidebar-texto-activo);
      }

      &--activo, &--activo:hover {
        background: var(--sidebar-bg-activo);
        color: var(--color-primario-claro);

        &::before {
          content: '';
          position: absolute;
          left: 0;
          top: 50%;
          transform: translateY(-50%);
          width: 3px;
          height: 60%;
          background: var(--color-primario);
          border-radius: 0 3px 3px 0;
        }
      }
    }

    .sidebar__icono {
      font-size: 20px;
      flex-shrink: 0;
      transition: color var(--transicion);
    }

    .sidebar__etiqueta {
      flex: 1;
      font-size: var(--fuente-tamano-sm);
      font-weight: 500;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .sidebar__flecha {
      font-size: 18px;
      transition: transform var(--transicion);
      flex-shrink: 0;
      &--abierta { transform: rotate(180deg); }
    }

    /* ── Submenú ── */
    .sidebar__submenu {
      max-height: 0;
      overflow: hidden;
      transition: max-height var(--transicion-lenta) ease;

      &--abierto { max-height: 300px; }
    }

    .sidebar__subitem {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      padding: 0.5rem 1.125rem 0.5rem 3.125rem;
      color: var(--sidebar-texto);
      text-decoration: none;
      font-size: var(--fuente-tamano-sm);
      transition: all var(--transicion);
      white-space: nowrap;

      &:hover {
        color: var(--sidebar-texto-activo);
        background: var(--sidebar-bg-hover);
      }

      &--activo {
        color: var(--color-primario-claro) !important;
        font-weight: 500;

        .sidebar__subitem-punto { background: var(--color-primario); }
      }
    }

    .sidebar__subitem-punto {
      width: 6px;
      height: 6px;
      border-radius: 50%;
      background: rgba(148, 163, 184, 0.4);
      flex-shrink: 0;
      transition: background var(--transicion);
    }

    /* ── Pie del sidebar ── */
    .sidebar__pie {
      flex-shrink: 0;
      padding-bottom: 0.5rem;
    }

    .sidebar__divisor {
      height: 1px;
      background: var(--sidebar-borde);
      margin: 0 1rem 0.5rem;
    }

    .sidebar__item--pie {
      color: var(--sidebar-texto);
      &:hover { color: var(--sidebar-texto-activo); background: var(--sidebar-bg-hover); }
    }

    /* Estado colapsado: centrar iconos */
    .sidebar--colapsado {
      .sidebar__item { justify-content: center; padding: 0.75rem; }
      .sidebar__item--pie { justify-content: center; }
    }
  `],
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
