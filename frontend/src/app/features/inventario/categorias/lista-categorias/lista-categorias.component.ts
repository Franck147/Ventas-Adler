import { Component, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

interface Categoria {
  id: string;
  nombre: string;
  descripcion: string;
  totalProductos: number;
  activo: boolean;
}

/** Listado de categorías del inventario */
@Component({
  selector: 'app-lista-categorias',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="pagina-encabezado">
      <div class="pagina-encabezado__info">
        <h1>Categorías</h1>
        <p>Organiza los productos por categorías</p>
      </div>
      <div class="pagina-encabezado__acciones">
        <a routerLink="nuevo" class="btn btn--primario">
          <span class="material-icons-round">add</span> Nueva Categoría
        </a>
      </div>
    </div>

    <div class="categorias-grid">
      @for (cat of categorias(); track cat.id) {
        <div class="categoria-card">
          <div class="categoria-card__icono">
            <span class="material-icons-round">label</span>
          </div>
          <div class="categoria-card__info">
            <h3>{{ cat.nombre }}</h3>
            <p>{{ cat.descripcion }}</p>
            <span class="badge badge--info">{{ cat.totalProductos }} productos</span>
          </div>
          <div class="categoria-card__acciones">
            <a [routerLink]="['editar', cat.id]" class="btn btn--fantasma btn--sm">
              <span class="material-icons-round">edit</span>
            </a>
            <button class="btn btn--fantasma btn--sm" style="color:var(--color-peligro)">
              <span class="material-icons-round">delete_outline</span>
            </button>
          </div>
        </div>
      }
    </div>
  `,
  styles: [`
    .categorias-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
      gap: 1rem;
    }
    .categoria-card {
      background: var(--fondo-tarjeta);
      border: 1px solid var(--borde-color);
      border-radius: var(--borde-radio-lg);
      padding: 1.25rem;
      display: flex;
      align-items: flex-start;
      gap: 1rem;
      box-shadow: var(--sombra-sm);
      transition: box-shadow var(--transicion);
      &:hover { box-shadow: var(--sombra-md); }

      &__icono {
        width: 44px; height: 44px;
        background: var(--color-primario-bg);
        border-radius: var(--borde-radio);
        display: flex; align-items: center; justify-content: center;
        flex-shrink: 0;
        .material-icons-round { font-size: 22px; color: var(--color-primario); }
      }
      &__info {
        flex: 1; min-width: 0;
        h3 { font-size: var(--fuente-tamano-base); font-weight: 600; margin-bottom: 0.25rem; }
        p { font-size: var(--fuente-tamano-xs); color: var(--texto-secundario); margin-bottom: 0.5rem; }
      }
      &__acciones { display: flex; gap: 0.25rem; flex-shrink: 0; }
    }
  `],
})
export class ListaCategoriasComponent implements OnInit {
  readonly categorias = signal<Categoria[]>([]);

  ngOnInit(): void {
    this.categorias.set([
      { id: '1', nombre: 'Electrónica', descripcion: 'Dispositivos y equipos electrónicos', totalProductos: 45, activo: true },
      { id: '2', nombre: 'Periféricos', descripcion: 'Accesorios para computadoras', totalProductos: 28, activo: true },
      { id: '3', nombre: 'Almacenamiento', descripcion: 'Discos, memorias y almacenamiento', totalProductos: 15, activo: true },
      { id: '4', nombre: 'Audio', descripcion: 'Audífonos, parlantes y micrófonos', totalProductos: 12, activo: true },
      { id: '5', nombre: 'Monitores', descripcion: 'Pantallas y displays', totalProductos: 8, activo: true },
      { id: '6', nombre: 'Cables', descripcion: 'Cables y conectores', totalProductos: 32, activo: true },
    ]);
  }
}
