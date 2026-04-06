import { Component, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';

interface ItemCompra {
  productoId: string;
  nombre: string;
  cantidad: number;
  precioUnitario: number;
  subtotal: number;
}

/** Interfaz para registrar una nueva compra / ingreso de stock */
@Component({
  selector: 'app-nueva-compra',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  template: `
    <div class="pagina-encabezado">
      <div class="pagina-encabezado__info">
        <h1>Nueva Compra</h1>
        <p>Registra el ingreso de stock al inventario</p>
      </div>
      <div class="pagina-encabezado__acciones">
        <a routerLink="/dashboard/compras/historial" class="btn btn--fantasma">
          <span class="material-icons-round">arrow_back</span> Cancelar
        </a>
      </div>
    </div>

    <div style="display: grid; grid-template-columns: 1fr 320px; gap: 1.5rem; align-items: start;">

      <!-- Panel principal -->
      <div style="display: flex; flex-direction: column; gap: 1.25rem;">

        <!-- Datos generales -->
        <div class="tarjeta">
          <div class="tarjeta__encabezado">
            <h3 class="tarjeta__titulo">Datos de la Compra</h3>
          </div>
          <div class="grid-form">
            <div class="campo-form">
              <label>Proveedor *</label>
              <select>
                <option value="">Seleccionar proveedor</option>
                <option>TechWorld SAC</option>
                <option>Distribuidora Lima</option>
                <option>Importaciones Sur</option>
              </select>
            </div>
            <div class="campo-form">
              <label>Fecha de compra</label>
              <input type="date" [value]="hoy" />
            </div>
            <div class="campo-form">
              <label>N° Factura del proveedor</label>
              <input type="text" placeholder="F001-00001" />
            </div>
          </div>
        </div>

        <!-- Agregar productos -->
        <div class="tarjeta">
          <div class="tarjeta__encabezado">
            <h3 class="tarjeta__titulo">Productos a Ingresar</h3>
          </div>

          <!-- Buscador de productos -->
          <div class="agregar-item">
            <div class="buscador" style="flex: 1;">
              <span class="material-icons-round">search</span>
              <input type="text" placeholder="Buscar producto por nombre o código..." />
            </div>
            <button class="btn btn--primario" (click)="agregarItem()">
              <span class="material-icons-round">add</span> Agregar
            </button>
          </div>

          <!-- Lista de ítems -->
          @if (items().length > 0) {
            <div class="tabla-contenedor" style="margin-top: 1rem;">
              <table class="tabla">
                <thead>
                  <tr>
                    <th>Producto</th>
                    <th>Cantidad</th>
                    <th>Precio Unitario</th>
                    <th>Subtotal</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  @for (item of items(); track item.productoId; let i = $index) {
                    <tr>
                      <td class="fw-600">{{ item.nombre }}</td>
                      <td>
                        <input
                          type="number"
                          class="input-tabla"
                          [value]="item.cantidad"
                          min="1"
                          (change)="actualizarCantidad(i, $event)"
                        />
                      </td>
                      <td>
                        <div class="d-flex items-center gap-1">
                          <span class="text-muted">S/</span>
                          <input
                            type="number"
                            class="input-tabla"
                            [value]="item.precioUnitario"
                            min="0"
                            step="0.01"
                            (change)="actualizarPrecio(i, $event)"
                          />
                        </div>
                      </td>
                      <td class="fw-600">S/ {{ item.subtotal | number:'1.2-2' }}</td>
                      <td>
                        <button class="btn btn--fantasma btn--sm" (click)="eliminarItem(i)"
                          style="color: var(--color-peligro)">
                          <span class="material-icons-round">close</span>
                        </button>
                      </td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          } @else {
            <div class="estado-vacio" style="padding: 2rem;">
              <span class="material-icons-round">add_shopping_cart</span>
              <p>Busca y agrega productos para registrar la compra</p>
            </div>
          }
        </div>
      </div>

      <!-- Panel lateral: resumen -->
      <div class="tarjeta resumen-compra">
        <div class="tarjeta__encabezado">
          <h3 class="tarjeta__titulo">Resumen</h3>
        </div>
        <div class="resumen-linea">
          <span>Productos</span>
          <span>{{ items().length }}</span>
        </div>
        <div class="resumen-linea">
          <span>Subtotal</span>
          <span>S/ {{ subtotal() | number:'1.2-2' }}</span>
        </div>
        <div class="resumen-linea">
          <span>IGV (18%)</span>
          <span>S/ {{ igv() | number:'1.2-2' }}</span>
        </div>
        <div class="resumen-linea resumen-linea--total">
          <span>TOTAL</span>
          <span>S/ {{ total() | number:'1.2-2' }}</span>
        </div>
        <div class="campo-form" style="margin-top: 1rem;">
          <label>Observaciones</label>
          <textarea placeholder="Condiciones, notas..." style="min-height: 80px;"></textarea>
        </div>
        <button
          class="btn btn--primario btn--lg w-full"
          [disabled]="items().length === 0"
        >
          <span class="material-icons-round">save</span>
          Registrar Compra
        </button>
      </div>
    </div>
  `,
  styles: [`
    .agregar-item { display: flex; gap: 0.75rem; align-items: center; }
    .input-tabla {
      padding: 0.375rem 0.625rem; border: 1px solid var(--borde-color);
      border-radius: var(--borde-radio-sm); font-size: var(--fuente-tamano-sm);
      width: 80px; outline: none; font-family: var(--fuente-base);
      &:focus { border-color: var(--color-primario); }
    }
    .resumen-compra { position: sticky; top: 1rem; }
    .resumen-linea {
      display: flex; justify-content: space-between;
      padding: 0.625rem 0; border-bottom: 1px solid var(--borde-color);
      font-size: var(--fuente-tamano-sm); color: var(--texto-secundario);
      &--total {
        font-size: 1.125rem; font-weight: 700;
        color: var(--texto-primario); border-bottom: none;
        padding-top: 0.875rem;
      }
    }
  `],
})
export class NuevaCompraComponent {
  readonly hoy = new Date().toISOString().split('T')[0];
  readonly items = signal<ItemCompra[]>([]);

  readonly subtotal = computed(() =>
    this.items().reduce((acc, item) => acc + item.subtotal, 0),
  );
  readonly igv = computed(() => this.subtotal() * 0.18);
  readonly total = computed(() => this.subtotal() + this.igv());

  agregarItem(): void {
    // En producción: abrir modal de búsqueda de productos
    this.items.update((lista) => [
      ...lista,
      {
        productoId: `prod-${Date.now()}`,
        nombre: 'Producto de ejemplo',
        cantidad: 1,
        precioUnitario: 100,
        subtotal: 100,
      },
    ]);
  }

  actualizarCantidad(index: number, event: Event): void {
    const cantidad = +(event.target as HTMLInputElement).value;
    this.items.update((lista) =>
      lista.map((item, i) =>
        i === index
          ? { ...item, cantidad, subtotal: cantidad * item.precioUnitario }
          : item,
      ),
    );
  }

  actualizarPrecio(index: number, event: Event): void {
    const precio = +(event.target as HTMLInputElement).value;
    this.items.update((lista) =>
      lista.map((item, i) =>
        i === index
          ? { ...item, precioUnitario: precio, subtotal: item.cantidad * precio }
          : item,
      ),
    );
  }

  eliminarItem(index: number): void {
    this.items.update((lista) => lista.filter((_, i) => i !== index));
  }
}
