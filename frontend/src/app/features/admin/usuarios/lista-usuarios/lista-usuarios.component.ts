import { Component, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

interface Usuario {
  id: string;
  nombre: string;
  correo: string;
  rol: string;
  tipo: 'usuario' | 'cliente';
  estado: 'activo' | 'inactivo';
  ultimoAcceso: string;
}

/** Listado unificado de usuarios y clientes con tabs */
@Component({
  selector: 'app-lista-usuarios',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="pagina-encabezado">
      <div class="pagina-encabezado__info">
        <h1>Usuarios y Clientes</h1>
        <p>Gestiona los usuarios del sistema y la base de clientes</p>
      </div>
      <div class="pagina-encabezado__acciones">
        <a routerLink="nuevo" class="btn btn--primario">
          <span class="material-icons-round">person_add</span> Nuevo Usuario
        </a>
      </div>
    </div>

    <!-- Tabs -->
    <div class="tabs" style="margin-bottom: 1.25rem;">
      <button
        class="tab"
        [class.tab--activo]="tabActiva() === 'todos'"
        (click)="tabActiva.set('todos')"
      >
        Todos ({{ usuarios().length }})
      </button>
      <button
        class="tab"
        [class.tab--activo]="tabActiva() === 'usuario'"
        (click)="tabActiva.set('usuario')"
      >
        <span class="material-icons-round">manage_accounts</span>
        Usuarios del sistema ({{ contarTipo('usuario') }})
      </button>
      <button
        class="tab"
        [class.tab--activo]="tabActiva() === 'cliente'"
        (click)="tabActiva.set('cliente')"
      >
        <span class="material-icons-round">people</span>
        Clientes ({{ contarTipo('cliente') }})
      </button>
    </div>

    <div class="tarjeta" style="padding: 0;">
      <div class="tabla-contenedor">
        <table class="tabla">
          <thead>
            <tr>
              <th>Usuario</th>
              <th>Correo</th>
              <th>Rol</th>
              <th>Tipo</th>
              <th>Último acceso</th>
              <th>Estado</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            @for (usuario of usuariosFiltrados(); track usuario.id) {
              <tr>
                <td>
                  <div class="d-flex items-center gap-1">
                    <div class="avatar" [class.avatar--cliente]="usuario.tipo === 'cliente'">
                      {{ usuario.nombre.charAt(0) }}
                    </div>
                    <span class="fw-600">{{ usuario.nombre }}</span>
                  </div>
                </td>
                <td class="text-muted text-sm">{{ usuario.correo }}</td>
                <td><span class="badge badge--info">{{ usuario.rol }}</span></td>
                <td>
                  <span [class]="'badge ' + (usuario.tipo === 'usuario' ? 'badge--gris' : 'badge--advertencia')">
                    {{ usuario.tipo === 'usuario' ? 'Sistema' : 'Cliente' }}
                  </span>
                </td>
                <td class="text-muted text-sm">{{ usuario.ultimoAcceso }}</td>
                <td>
                  <span [class]="'badge ' + (usuario.estado === 'activo' ? 'badge--exito' : 'badge--peligro')">
                    {{ usuario.estado | titlecase }}
                  </span>
                </td>
                <td>
                  <div class="d-flex gap-1">
                    <a [routerLink]="['editar', usuario.id]" class="btn btn--fantasma btn--sm">
                      <span class="material-icons-round">edit</span>
                    </a>
                    <button class="btn btn--fantasma btn--sm" style="color: var(--color-peligro)">
                      <span class="material-icons-round">{{ usuario.estado === 'activo' ? 'block' : 'check_circle' }}</span>
                    </button>
                  </div>
                </td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    </div>
  `,
  styles: [`
    .tabs { display: flex; gap: 0.375rem; background: var(--fondo-tarjeta); border: 1px solid var(--borde-color); border-radius: var(--borde-radio-lg); padding: 0.375rem; width: fit-content; }
    .tab {
      display: flex; align-items: center; gap: 0.375rem;
      padding: 0.5rem 1rem; border-radius: var(--borde-radio); border: none;
      background: transparent; cursor: pointer; font-size: var(--fuente-tamano-sm);
      color: var(--texto-secundario); transition: all var(--transicion); font-family: var(--fuente-base);
      .material-icons-round { font-size: 16px; }
      &--activo { background: var(--color-primario); color: white; }
      &:hover:not(&--activo) { background: var(--fondo-app); }
    }
    .avatar {
      width: 34px; height: 34px; border-radius: 50%;
      background: var(--color-primario-bg); color: var(--color-primario);
      font-weight: 700; font-size: 0.875rem;
      display: flex; align-items: center; justify-content: center; flex-shrink: 0;
      &--cliente { background: var(--color-advertencia-bg); color: #d97706; }
    }
  `],
})
export class ListaUsuariosComponent implements OnInit {
  readonly usuarios = signal<Usuario[]>([]);
  readonly tabActiva = signal<'todos' | 'usuario' | 'cliente'>('todos');

  usuariosFiltrados() {
    const tab = this.tabActiva();
    if (tab === 'todos') return this.usuarios();
    return this.usuarios().filter((u) => u.tipo === tab);
  }

  contarTipo(tipo: string): number {
    return this.usuarios().filter((u) => u.tipo === tipo).length;
  }

  ngOnInit(): void {
    this.usuarios.set([
      { id: '1', nombre: 'Admin Sistema', correo: 'admin@empresa.com', rol: 'Administrador', tipo: 'usuario', estado: 'activo', ultimoAcceso: 'Hoy 10:30' },
      { id: '2', nombre: 'Vendedor 1', correo: 'vendedor1@empresa.com', rol: 'Vendedor', tipo: 'usuario', estado: 'activo', ultimoAcceso: 'Hoy 09:15' },
      { id: '3', nombre: 'María García', correo: 'mgarcia@email.com', rol: 'Cliente', tipo: 'cliente', estado: 'activo', ultimoAcceso: '05/04/2026' },
      { id: '4', nombre: 'Carlos Pérez', correo: 'cperez@email.com', rol: 'Cliente', tipo: 'cliente', estado: 'activo', ultimoAcceso: '04/04/2026' },
      { id: '5', nombre: 'Almacenero', correo: 'almacen@empresa.com', rol: 'Almacén', tipo: 'usuario', estado: 'inactivo', ultimoAcceso: '01/04/2026' },
    ]);
  }
}
