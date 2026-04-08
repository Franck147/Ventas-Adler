import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { MatBadgeModule } from '@angular/material/badge';
import { SidebarService } from '../../core/services/sidebar.service';
import { AuthService } from '../../core/services/auth.service';

/**
 * Header superior del dashboard.
 * Contiene: botón toggle sidebar, breadcrumb, búsqueda y perfil de usuario.
 */
@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule, RouterLink, MatButtonModule, MatIconModule, MatMenuModule, MatBadgeModule],
  templateUrl: './header.component.html',
  styleUrl: './header.component.scss',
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
