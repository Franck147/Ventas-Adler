import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { SidebarService } from '../../core/services/sidebar.service';
import { AuthService } from '../../core/services/auth.service';

/**
 * Header superior del dashboard.
 * Contiene: botón toggle sidebar, breadcrumb, búsqueda y perfil de usuario.
 */
@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <header class="header">
      <!-- Grupo izquierdo: toggle y búsqueda -->
      <div class="header__izquierda">
        <button
          class="header__btn-toggle"
          (click)="sidebarService.toggleSidebar()"
          title="Alternar menú lateral"
        >
          <span class="material-icons-round">menu</span>
        </button>

        <div class="buscador header__buscador">
          <span class="material-icons-round">search</span>
          <input type="text" placeholder="Buscar productos, ventas..." />
        </div>
      </div>

      <!-- Grupo derecho: notificaciones y perfil -->
      <div class="header__derecha">

        <!-- Notificaciones -->
        <button class="header__btn-icono" title="Notificaciones">
          <span class="material-icons-round">notifications_none</span>
          <span class="header__badge">3</span>
        </button>

        <!-- Separador -->
        <div class="header__separador"></div>

        <!-- Perfil de usuario -->
        <div class="header__perfil" (click)="toggleMenuPerfil()">
          <div class="header__avatar">
            {{ iniciales() }}
          </div>
          <div class="header__perfil-info">
            <span class="header__nombre">{{ authService.usuarioActual()?.nombre || 'Usuario' }}</span>
            <span class="header__rol">Administrador</span>
          </div>
          <span class="material-icons-round header__flecha">expand_more</span>

          <!-- Dropdown del perfil -->
          @if (menuPerfilAbierto()) {
            <div class="header__dropdown">
              <a class="header__dropdown-item" routerLink="/dashboard/admin/usuarios">
                <span class="material-icons-round">manage_accounts</span>
                Mi perfil
              </a>
              <a class="header__dropdown-item" routerLink="/dashboard/admin/roles">
                <span class="material-icons-round">settings</span>
                Configuración
              </a>
              <div class="header__dropdown-divisor"></div>
              <button class="header__dropdown-item header__dropdown-item--peligro" (click)="cerrarSesion()">
                <span class="material-icons-round">logout</span>
                Cerrar sesión
              </button>
            </div>
          }
        </div>

      </div>
    </header>
  `,
  styles: [`
    :host { display: block; }

    .header {
      height: var(--header-altura);
      background: var(--fondo-tarjeta);
      border-bottom: 1px solid var(--borde-color);
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 0 1.75rem;
      gap: 1rem;
      box-shadow: var(--sombra-sm);
      position: relative;
      z-index: 50;
    }

    .header__izquierda, .header__derecha {
      display: flex;
      align-items: center;
      gap: 0.75rem;
    }

    .header__btn-toggle, .header__btn-icono {
      width: 38px;
      height: 38px;
      border-radius: var(--borde-radio);
      border: none;
      background: transparent;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      color: var(--texto-secundario);
      transition: all var(--transicion);
      position: relative;
      flex-shrink: 0;

      .material-icons-round { font-size: 22px; }

      &:hover {
        background: var(--fondo-app);
        color: var(--texto-primario);
      }
    }

    .header__badge {
      position: absolute;
      top: 4px;
      right: 4px;
      width: 16px;
      height: 16px;
      border-radius: 50%;
      background: var(--color-peligro);
      color: white;
      font-size: 10px;
      font-weight: 700;
      display: flex;
      align-items: center;
      justify-content: center;
      line-height: 1;
    }

    .header__buscador {
      width: 280px;
      @media (max-width: 900px) { display: none; }
    }

    .header__separador {
      width: 1px;
      height: 28px;
      background: var(--borde-color);
    }

    .header__perfil {
      display: flex;
      align-items: center;
      gap: 0.625rem;
      cursor: pointer;
      padding: 0.375rem 0.75rem;
      border-radius: var(--borde-radio);
      transition: background var(--transicion);
      position: relative;
      user-select: none;

      &:hover { background: var(--fondo-app); }
    }

    .header__avatar {
      width: 36px;
      height: 36px;
      border-radius: 50%;
      background: linear-gradient(135deg, var(--color-primario), #818cf8);
      color: white;
      font-size: var(--fuente-tamano-sm);
      font-weight: 700;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }

    .header__perfil-info {
      display: flex;
      flex-direction: column;
      @media (max-width: 640px) { display: none; }
    }

    .header__nombre {
      font-size: var(--fuente-tamano-sm);
      font-weight: 600;
      color: var(--texto-primario);
      line-height: 1.3;
      white-space: nowrap;
    }

    .header__rol {
      font-size: var(--fuente-tamano-xs);
      color: var(--texto-terciario);
      white-space: nowrap;
    }

    .header__flecha {
      font-size: 18px;
      color: var(--texto-terciario);
    }

    /* Dropdown del perfil */
    .header__dropdown {
      position: absolute;
      top: calc(100% + 8px);
      right: 0;
      width: 200px;
      background: var(--fondo-tarjeta);
      border: 1px solid var(--borde-color);
      border-radius: var(--borde-radio-lg);
      box-shadow: var(--sombra-xl);
      z-index: 200;
      overflow: hidden;
      animation: slideDown 0.15s ease;
    }

    @keyframes slideDown {
      from { opacity: 0; transform: translateY(-8px); }
      to { opacity: 1; transform: translateY(0); }
    }

    .header__dropdown-item {
      display: flex;
      align-items: center;
      gap: 0.625rem;
      padding: 0.75rem 1rem;
      color: var(--texto-secundario);
      font-size: var(--fuente-tamano-sm);
      text-decoration: none;
      background: none;
      border: none;
      width: 100%;
      cursor: pointer;
      transition: all var(--transicion);
      font-family: var(--fuente-base);

      .material-icons-round { font-size: 18px; }

      &:hover {
        background: var(--fondo-app);
        color: var(--texto-primario);
      }

      &--peligro:hover {
        background: var(--color-peligro-bg);
        color: var(--color-peligro);
      }
    }

    .header__dropdown-divisor {
      height: 1px;
      background: var(--borde-color);
      margin: 0.25rem 0;
    }
  `],
})
export class HeaderComponent {
  readonly sidebarService = inject(SidebarService);
  readonly authService = inject(AuthService);
  readonly menuPerfilAbierto = signal(false);

  iniciales(): string {
    const nombre = this.authService.usuarioActual()?.nombre || 'U';
    return nombre.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase();
  }

  toggleMenuPerfil(): void {
    this.menuPerfilAbierto.update((v) => !v);
  }

  cerrarSesion(): void {
    this.authService.cerrarSesion();
  }
}
