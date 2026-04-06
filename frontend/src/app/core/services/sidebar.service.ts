import { Injectable, signal, computed } from '@angular/core';

/** Secciones colapsables del menú lateral */
export type SeccionMenu = 'inventario' | 'compras' | 'ventas' | 'admin' | 'reportes';

export interface EstadoSubMenus {
  inventario: boolean;
  compras: boolean;
  ventas: boolean;
  admin: boolean;
  reportes: boolean;
}

/**
 * Servicio para controlar el estado del Sidebar usando Signals de Angular.
 * Maneja:
 *  - Colapsar/expandir el sidebar completo
 *  - Abrir/cerrar submenús de cada sección
 */
@Injectable({ providedIn: 'root' })
export class SidebarService {
  // ── Estado del sidebar (colapsado/expandido) ──
  readonly colapsado = signal<boolean>(false);

  // ── Estado de cada submenú (abierto/cerrado) ──
  readonly subMenusAbiertos = signal<EstadoSubMenus>({
    inventario: false,
    compras: false,
    ventas: false,
    admin: false,
    reportes: false,
  });

  // ── Señal derivada: ancho del sidebar según su estado ──
  readonly anchoPx = computed(() => (this.colapsado() ? '72px' : '260px'));

  /** Alterna entre sidebar colapsado y expandido */
  toggleSidebar(): void {
    this.colapsado.update((estado) => !estado);
    // Al colapsar, cerrar todos los submenús
    if (this.colapsado()) {
      this.cerrarTodosLosSubMenus();
    }
  }

  /** Alterna la visibilidad de un submenú específico */
  toggleSubMenu(seccion: SeccionMenu): void {
    this.subMenusAbiertos.update((estado) => ({
      ...estado,
      [seccion]: !estado[seccion],
    }));
  }

  /** Abre un submenú y cierra los demás (comportamiento acordeón) */
  abrirSubMenuExclusivo(seccion: SeccionMenu): void {
    this.subMenusAbiertos.update(() => ({
      inventario: seccion === 'inventario',
      compras: seccion === 'compras',
      ventas: seccion === 'ventas',
      admin: seccion === 'admin',
      reportes: seccion === 'reportes',
    }));
  }

  /** Cierra todos los submenús */
  cerrarTodosLosSubMenus(): void {
    this.subMenusAbiertos.set({
      inventario: false,
      compras: false,
      ventas: false,
      admin: false,
      reportes: false,
    });
  }

  /** Verifica si un submenú está abierto */
  estaAbierto(seccion: SeccionMenu): boolean {
    return this.subMenusAbiertos()[seccion];
  }
}
