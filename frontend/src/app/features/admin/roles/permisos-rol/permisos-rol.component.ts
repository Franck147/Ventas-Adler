import { Component, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';

interface GrupoPermisos {
  modulo: string;
  icono: string;
  permisos: { clave: string; etiqueta: string; activo: boolean }[];
}

/** Configuración de permisos para un rol específico */
@Component({
  selector: 'app-permisos-rol',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="pagina-encabezado">
      <div class="pagina-encabezado__info">
        <h1>Permisos del Rol: {{ nombreRol() }}</h1>
        <p>Configura qué acciones puede realizar este rol</p>
      </div>
      <div class="pagina-encabezado__acciones">
        <a routerLink="/dashboard/admin/roles" class="btn btn--fantasma">
          <span class="material-icons-round">arrow_back</span> Volver
        </a>
        <button class="btn btn--primario" (click)="guardar()">
          <span class="material-icons-round">save</span> Guardar Permisos
        </button>
      </div>
    </div>

    <div class="permisos-grid">
      @for (grupo of grupos(); track grupo.modulo) {
        <div class="tarjeta">
          <div class="tarjeta__encabezado">
            <div class="d-flex items-center gap-1">
              <div class="modulo-icono">
                <span class="material-icons-round">{{ grupo.icono }}</span>
              </div>
              <h3 class="tarjeta__titulo">{{ grupo.modulo }}</h3>
            </div>
            <button class="btn btn--fantasma btn--sm" (click)="toggleGrupo(grupo)">
              {{ todosActivos(grupo) ? 'Desmarcar todo' : 'Marcar todo' }}
            </button>
          </div>
          <div class="permisos-lista">
            @for (permiso of grupo.permisos; track permiso.clave) {
              <label class="permiso-toggle">
                <input
                  type="checkbox"
                  [(ngModel)]="permiso.activo"
                  [ngModelOptions]="{standalone: true}"
                />
                <div class="permiso-toggle__check"></div>
                <span>{{ permiso.etiqueta }}</span>
              </label>
            }
          </div>
        </div>
      }
    </div>
  `,
  styles: [`
    .permisos-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 1.25rem; }
    .modulo-icono {
      width: 34px; height: 34px; border-radius: var(--borde-radio-sm);
      background: var(--color-primario-bg); display: flex; align-items: center; justify-content: center;
      .material-icons-round { font-size: 18px; color: var(--color-primario); }
    }
    .permisos-lista { display: flex; flex-direction: column; gap: 0.5rem; }
    .permiso-toggle {
      display: flex; align-items: center; gap: 0.75rem; cursor: pointer;
      padding: 0.5rem; border-radius: var(--borde-radio-sm);
      transition: background var(--transicion);
      &:hover { background: var(--fondo-app); }
      input { display: none; }
      &__check {
        width: 18px; height: 18px; border-radius: 4px;
        border: 2px solid var(--borde-color); flex-shrink: 0;
        transition: all var(--transicion); background: white;
        position: relative;
      }
      input:checked + &__check {
        background: var(--color-primario); border-color: var(--color-primario);
        &::after {
          content: '✓'; position: absolute; top: 50%; left: 50%;
          transform: translate(-50%, -50%); color: white; font-size: 12px; font-weight: 700;
        }
      }
      span { font-size: var(--fuente-tamano-sm); color: var(--texto-primario); }
    }
  `],
})
export class PermisosRolComponent implements OnInit {
  readonly nombreRol = signal('Vendedor');
  readonly grupos = signal<GrupoPermisos[]>([]);

  constructor(private route: ActivatedRoute) {}

  ngOnInit(): void {
    const rolId = this.route.snapshot.paramMap.get('id') ?? '';
    // TODO: cargar permisos reales del rolId desde el servicio
    void rolId;
    this.grupos.set([
      {
        modulo: 'Ventas', icono: 'point_of_sale',
        permisos: [
          { clave: 'ventas.ver', etiqueta: 'Ver historial de ventas', activo: true },
          { clave: 'ventas.crear', etiqueta: 'Registrar nuevas ventas', activo: true },
          { clave: 'ventas.anular', etiqueta: 'Anular ventas', activo: false },
        ],
      },
      {
        modulo: 'Inventario', icono: 'inventory_2',
        permisos: [
          { clave: 'productos.ver', etiqueta: 'Ver productos', activo: true },
          { clave: 'productos.crear', etiqueta: 'Crear productos', activo: false },
          { clave: 'productos.editar', etiqueta: 'Editar productos', activo: false },
          { clave: 'productos.eliminar', etiqueta: 'Eliminar productos', activo: false },
        ],
      },
      {
        modulo: 'Compras', icono: 'shopping_cart',
        permisos: [
          { clave: 'compras.ver', etiqueta: 'Ver historial de compras', activo: false },
          { clave: 'compras.crear', etiqueta: 'Registrar compras', activo: false },
        ],
      },
      {
        modulo: 'Reportes', icono: 'bar_chart',
        permisos: [
          { clave: 'reportes.ver', etiqueta: 'Ver reportes generales', activo: false },
          { clave: 'reportes.exportar', etiqueta: 'Exportar reportes', activo: false },
        ],
      },
    ]);
  }

  todosActivos(grupo: GrupoPermisos): boolean {
    return grupo.permisos.every((p) => p.activo);
  }

  toggleGrupo(grupo: GrupoPermisos): void {
    const activar = !this.todosActivos(grupo);
    this.grupos.update((gs) =>
      gs.map((g) =>
        g.modulo === grupo.modulo
          ? { ...g, permisos: g.permisos.map((p) => ({ ...p, activo: activar })) }
          : g,
      ),
    );
  }

  guardar(): void {
    alert('Permisos guardados exitosamente');
  }
}
