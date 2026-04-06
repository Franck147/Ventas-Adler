import { Component, signal, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';

interface Producto {
  id: string;
  codigo: string;
  nombre: string;
  categoria: string;
  stock: number;
  stockMinimo: number;
  precioCompra: number;
  precioVenta: number;
  activo: boolean;
}

/**
 * Componente de listado de productos.
 * Muestra una tabla paginada con opciones de búsqueda y filtrado.
 */
@Component({
  selector: 'app-lista-productos',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="pagina-encabezado">
      <div class="pagina-encabezado__info">
        <h1>Productos</h1>
        <p>Gestiona el catálogo de productos del inventario</p>
      </div>
      <div class="pagina-encabezado__acciones">
        <button class="btn btn--fantasma">
          <span class="material-icons-round">file_download</span>
          Exportar
        </button>
        <a routerLink="nuevo" class="btn btn--primario">
          <span class="material-icons-round">add</span>
          Nuevo Producto
        </a>
      </div>
    </div>

    <!-- Filtros y búsqueda -->
    <div class="tarjeta" style="margin-bottom: 1.25rem;">
      <div class="d-flex gap-2 items-center justify-between" style="flex-wrap: wrap;">
        <div class="buscador">
          <span class="material-icons-round">search</span>
          <input
            type="text"
            placeholder="Buscar por nombre o código..."
            (input)="filtrar($event)"
          />
        </div>
        <div class="d-flex gap-1 items-center">
          <select class="filtro-select" (change)="filtrarCategoria($event)">
            <option value="">Todas las categorías</option>
            <option value="Electrónica">Electrónica</option>
            <option value="Ropa">Ropa</option>
            <option value="Alimentos">Alimentos</option>
          </select>
          <select class="filtro-select">
            <option value="">Todos los estados</option>
            <option value="bajo">Stock bajo</option>
            <option value="normal">Stock normal</option>
          </select>
        </div>
      </div>
    </div>

    <!-- Tabla de productos -->
    <div class="tarjeta" style="padding: 0;">
      <div class="tabla-contenedor">
        <table class="tabla">
          <thead>
            <tr>
              <th>Código</th>
              <th>Producto</th>
              <th>Categoría</th>
              <th>Stock</th>
              <th>P. Compra</th>
              <th>P. Venta</th>
              <th>Estado</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            @for (producto of productosFiltrados(); track producto.id) {
              <tr>
                <td>
                  <span class="codigo-chip">{{ producto.codigo }}</span>
                </td>
                <td>
                  <div class="producto-nombre">
                    <div class="producto-avatar">
                      {{ producto.nombre.charAt(0) }}
                    </div>
                    <div>
                      <div class="fw-600">{{ producto.nombre }}</div>
                    </div>
                  </div>
                </td>
                <td>
                  <span class="badge badge--info">{{ producto.categoria }}</span>
                </td>
                <td>
                  <div class="stock-celda">
                    <span [class]="'stock-numero ' + (producto.stock <= producto.stockMinimo ? 'stock-bajo' : '')">
                      {{ producto.stock }}
                    </span>
                    @if (producto.stock <= producto.stockMinimo) {
                      <span class="material-icons-round stock-alerta" title="Stock bajo mínimo">warning</span>
                    }
                  </div>
                </td>
                <td class="text-muted">S/ {{ producto.precioCompra | number:'1.2-2' }}</td>
                <td class="fw-600">S/ {{ producto.precioVenta | number:'1.2-2' }}</td>
                <td>
                  <span [class]="'badge ' + (producto.activo ? 'badge--exito' : 'badge--gris')">
                    {{ producto.activo ? 'Activo' : 'Inactivo' }}
                  </span>
                </td>
                <td>
                  <div class="d-flex gap-1">
                    <a
                      [routerLink]="['editar', producto.id]"
                      class="btn btn--fantasma btn--sm"
                      title="Editar"
                    >
                      <span class="material-icons-round">edit</span>
                    </a>
                    <a
                      [routerLink]="['/dashboard/inventario/kardex/producto', producto.id]"
                      class="btn btn--fantasma btn--sm"
                      title="Ver Kardex"
                    >
                      <span class="material-icons-round">swap_vert</span>
                    </a>
                    <button
                      class="btn btn--fantasma btn--sm"
                      title="Eliminar"
                      (click)="eliminar(producto.id)"
                      style="color: var(--color-peligro)"
                    >
                      <span class="material-icons-round">delete_outline</span>
                    </button>
                  </div>
                </td>
              </tr>
            } @empty {
              <tr>
                <td colspan="8">
                  <div class="estado-vacio">
                    <span class="material-icons-round">inventory_2</span>
                    <p>No se encontraron productos</p>
                    <a routerLink="nuevo" class="btn btn--primario btn--sm">
                      <span class="material-icons-round">add</span> Agregar producto
                    </a>
                  </div>
                </td>
              </tr>
            }
          </tbody>
        </table>
      </div>

      <!-- Paginación -->
      <div class="paginacion">
        <span>Mostrando {{ productosFiltrados().length }} de {{ productos().length }} productos</span>
        <div class="paginacion__controles">
          <button class="paginacion__btn" [disabled]="paginaActual() === 1" (click)="cambiarPagina(paginaActual() - 1)">
            <span class="material-icons-round" style="font-size:16px">chevron_left</span>
          </button>
          @for (p of totalPaginas(); track p) {
            <button
              class="paginacion__btn"
              [class.paginacion__btn--activo]="p === paginaActual()"
              (click)="cambiarPagina(p)"
            >{{ p }}</button>
          }
          <button class="paginacion__btn" (click)="cambiarPagina(paginaActual() + 1)">
            <span class="material-icons-round" style="font-size:16px">chevron_right</span>
          </button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .codigo-chip {
      font-family: monospace;
      font-size: 0.8rem;
      background: var(--fondo-app);
      padding: 2px 8px;
      border-radius: 4px;
      border: 1px solid var(--borde-color);
      color: var(--texto-secundario);
    }
    .producto-nombre { display: flex; align-items: center; gap: 0.75rem; }
    .producto-avatar {
      width: 34px; height: 34px;
      border-radius: var(--borde-radio);
      background: var(--color-primario-bg);
      color: var(--color-primario);
      display: flex; align-items: center; justify-content: center;
      font-weight: 700; font-size: 0.875rem; flex-shrink: 0;
    }
    .stock-celda { display: flex; align-items: center; gap: 0.375rem; }
    .stock-numero { font-weight: 600; font-size: var(--fuente-tamano-sm); }
    .stock-bajo { color: var(--color-peligro); }
    .stock-alerta { font-size: 16px; color: var(--color-advertencia); }
    .filtro-select {
      padding: 0.5rem 0.75rem;
      border: 1px solid var(--borde-color);
      border-radius: var(--borde-radio);
      font-size: var(--fuente-tamano-sm);
      color: var(--texto-primario);
      background: var(--fondo-input);
      cursor: pointer;
      outline: none;
      font-family: var(--fuente-base);
      &:focus { border-color: var(--color-primario); }
    }
  `],
})
export class ListaProductosComponent implements OnInit {
  readonly productos = signal<Producto[]>([]);
  readonly productosFiltrados = signal<Producto[]>([]);
  readonly paginaActual = signal(1);
  readonly totalPaginas = signal([1, 2, 3]);

  ngOnInit(): void {
    // Datos de demostración
    const datos: Producto[] = Array.from({ length: 12 }, (_, i) => ({
      id: `prod-${i + 1}`,
      codigo: `PROD-${String(i + 1).padStart(3, '0')}`,
      nombre: ['Laptop HP 15"', 'Mouse Inalámbrico', 'Teclado Mecánico', 'Monitor 27"',
        'Audífonos Bluetooth', 'Webcam HD', 'USB Hub 7 puertos', 'SSD 1TB',
        'RAM 16GB DDR4', 'Mousepad XL', 'Cable HDMI 2m', 'Cargador USB-C'][i],
      categoria: ['Electrónica', 'Periféricos', 'Periféricos', 'Monitores',
        'Audio', 'Periféricos', 'Accesorios', 'Almacenamiento',
        'Componentes', 'Accesorios', 'Cables', 'Cargadores'][i],
      stock: [15, 3, 8, 2, 20, 5, 30, 10, 7, 25, 50, 12][i],
      stockMinimo: 5,
      precioCompra: [650, 25, 85, 280, 45, 30, 18, 90, 55, 12, 5, 15][i],
      precioVenta: [1200, 49.9, 150, 499, 89.9, 65, 35, 160, 99, 25, 12, 29.9][i],
      activo: i !== 3,
    }));
    this.productos.set(datos);
    this.productosFiltrados.set(datos);
  }

  filtrar(event: Event): void {
    const termino = (event.target as HTMLInputElement).value.toLowerCase();
    this.productosFiltrados.set(
      this.productos().filter(
        (p) =>
          p.nombre.toLowerCase().includes(termino) ||
          p.codigo.toLowerCase().includes(termino),
      ),
    );
  }

  filtrarCategoria(event: Event): void {
    const cat = (event.target as HTMLSelectElement).value;
    this.productosFiltrados.set(
      cat ? this.productos().filter((p) => p.categoria === cat) : this.productos(),
    );
  }

  cambiarPagina(pagina: number): void {
    this.paginaActual.set(pagina);
  }

  eliminar(id: string): void {
    if (confirm('¿Estás seguro de eliminar este producto?')) {
      this.productos.update((lista) => lista.filter((p) => p.id !== id));
      this.productosFiltrados.update((lista) => lista.filter((p) => p.id !== id));
    }
  }
}
