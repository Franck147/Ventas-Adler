import { Component, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

interface Rol {
  id: string;
  nombre: string;
  descripcion: string;
  totalUsuarios: number;
  permisos: string[];
  esProtegido: boolean;
}

/** Listado de roles del sistema */
@Component({
  selector: 'app-lista-roles',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="pagina-encabezado">
      <div class="pagina-encabezado__info">
        <h1>Roles del Sistema</h1>
        <p>Configura los roles y permisos de acceso</p>
      </div>
      <div class="pagina-encabezado__acciones">
        <button class="btn btn--primario">
          <span class="material-icons-round">add</span> Nuevo Rol
        </button>
      </div>
    </div>

    <div class="roles-grid">
      @for (rol of roles(); track rol.id) {
        <div class="rol-card">
          <div class="rol-card__encabezado">
            <div class="rol-icon">
              <span class="material-icons-round">verified_user</span>
            </div>
            <div>
              <h3 class="rol-card__nombre">{{ rol.nombre }}</h3>
              <p class="rol-card__desc">{{ rol.descripcion }}</p>
            </div>
            @if (rol.esProtegido) {
              <span class="badge badge--advertencia" style="margin-left: auto; flex-shrink: 0;">
                <span class="material-icons-round" style="font-size:12px">lock</span> Protegido
              </span>
            }
          </div>

          <div class="rol-card__stats">
            <span class="material-icons-round">people</span>
            {{ rol.totalUsuarios }} usuario{{ rol.totalUsuarios !== 1 ? 's' : '' }}
          </div>

          <div class="rol-card__permisos">
            @for (permiso of rol.permisos.slice(0, 4); track permiso) {
              <span class="permiso-chip">{{ permiso }}</span>
            }
            @if (rol.permisos.length > 4) {
              <span class="permiso-chip permiso-chip--mas">+{{ rol.permisos.length - 4 }}</span>
            }
          </div>

          <div class="rol-card__acciones">
            <a [routerLink]="['permisos', rol.id]" class="btn btn--secundario btn--sm">
              <span class="material-icons-round">tune</span> Configurar Permisos
            </a>
            @if (!rol.esProtegido) {
              <button class="btn btn--fantasma btn--sm" style="color: var(--color-peligro)">
                <span class="material-icons-round">delete_outline</span>
              </button>
            }
          </div>
        </div>
      }
    </div>
  `,
  styles: [`
    .roles-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(320px, 1fr)); gap: 1rem; }
    .rol-card {
      background: var(--fondo-tarjeta); border: 1px solid var(--borde-color);
      border-radius: var(--borde-radio-lg); padding: 1.25rem;
      display: flex; flex-direction: column; gap: 1rem;
      box-shadow: var(--sombra-sm); transition: box-shadow var(--transicion);
      &:hover { box-shadow: var(--sombra-md); }
      &__encabezado { display: flex; align-items: flex-start; gap: 0.875rem; }
      &__nombre { font-size: var(--fuente-tamano-base); font-weight: 700; margin-bottom: 0.125rem; }
      &__desc { font-size: var(--fuente-tamano-xs); color: var(--texto-secundario); }
      &__stats { display: flex; align-items: center; gap: 0.375rem; font-size: var(--fuente-tamano-sm); color: var(--texto-secundario); .material-icons-round { font-size: 16px; } }
      &__permisos { display: flex; flex-wrap: wrap; gap: 0.375rem; }
      &__acciones { display: flex; gap: 0.5rem; align-items: center; }
    }
    .rol-icon {
      width: 42px; height: 42px; border-radius: var(--borde-radio);
      background: var(--color-primario-bg); flex-shrink: 0;
      display: flex; align-items: center; justify-content: center;
      .material-icons-round { font-size: 22px; color: var(--color-primario); }
    }
    .permiso-chip {
      padding: 0.2rem 0.5rem; background: var(--fondo-app);
      border: 1px solid var(--borde-color); border-radius: 4px;
      font-size: 0.7rem; color: var(--texto-secundario);
      &--mas { background: var(--color-primario-bg); color: var(--color-primario); border-color: transparent; font-weight: 600; }
    }
  `],
})
export class ListaRolesComponent implements OnInit {
  readonly roles = signal<Rol[]>([]);

  ngOnInit(): void {
    this.roles.set([
      { id: '1', nombre: 'Administrador', descripcion: 'Acceso completo al sistema', totalUsuarios: 1, permisos: ['Ventas', 'Compras', 'Inventario', 'Reportes', 'Usuarios', 'Roles'], esProtegido: true },
      { id: '2', nombre: 'Vendedor', descripcion: 'Puede registrar y consultar ventas', totalUsuarios: 2, permisos: ['Ventas', 'Inventario (consulta)', 'Clientes'], esProtegido: false },
      { id: '3', nombre: 'Almacenero', descripcion: 'Gestiona el inventario y compras', totalUsuarios: 1, permisos: ['Inventario', 'Compras', 'Proveedores', 'Kardex'], esProtegido: false },
      { id: '4', nombre: 'Contador', descripcion: 'Acceso a reportes y finanzas', totalUsuarios: 0, permisos: ['Reportes', 'Ventas (consulta)', 'Compras (consulta)'], esProtegido: false },
    ]);
  }
}
