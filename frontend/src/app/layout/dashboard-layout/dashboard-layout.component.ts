import { Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { CommonModule } from '@angular/common';
import { SidebarComponent } from '../sidebar/sidebar.component';
import { HeaderComponent } from '../header/header.component';
import { SidebarService } from '../../core/services/sidebar.service';

/**
 * Layout principal del Dashboard.
 * Contiene el Sidebar lateral y el área de contenido con RouterOutlet.
 * Reacciona al estado del sidebar (colapsado/expandido) mediante Signals.
 */
@Component({
  selector: 'app-dashboard-layout',
  standalone: true,
  imports: [CommonModule, RouterOutlet, SidebarComponent, HeaderComponent],
  template: `
    <div class="layout" [class.layout--colapsado]="sidebarService.colapsado()">
      <!-- Sidebar lateral -->
      <app-sidebar class="layout__sidebar" />

      <!-- Área de contenido principal -->
      <div class="layout__contenido">
        <!-- Header superior -->
        <app-header class="layout__header" />

        <!-- Área de vistas (Router Outlet) -->
        <main class="layout__main">
          <router-outlet />
        </main>
      </div>
    </div>
  `,
  styles: [`
    :host { display: block; height: 100vh; overflow: hidden; }

    .layout {
      display: grid;
      grid-template-columns: var(--sidebar-ancho) 1fr;
      grid-template-rows: 1fr;
      height: 100vh;
      transition: grid-template-columns var(--transicion-lenta);

      &--colapsado {
        grid-template-columns: var(--sidebar-ancho-colapsado) 1fr;
      }
    }

    .layout__sidebar {
      grid-column: 1;
      grid-row: 1;
      z-index: 100;
    }

    .layout__contenido {
      grid-column: 2;
      display: flex;
      flex-direction: column;
      height: 100vh;
      overflow: hidden;
      min-width: 0;
    }

    .layout__header {
      flex-shrink: 0;
    }

    .layout__main {
      flex: 1;
      overflow-y: auto;
      padding: 1.75rem 2rem;
      background: var(--fondo-app);
    }
  `],
})
export class DashboardLayoutComponent {
  readonly sidebarService = inject(SidebarService);
}
