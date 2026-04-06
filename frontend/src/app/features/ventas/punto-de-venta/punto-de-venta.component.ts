import { Component, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';

interface ProductoPOS {
  id: string;
  codigo: string;
  nombre: string;
  precio: number;
  stock: number;
}

interface ItemCarrito {
  producto: ProductoPOS;
  cantidad: number;
  subtotal: number;
}

/** Punto de Venta (POS) — interfaz para registrar ventas */
@Component({
  selector: 'app-punto-de-venta',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="pos-layout">

      <!-- Panel izquierdo: catálogo de productos -->
      <div class="pos-catalogo">
        <div class="pos-catalogo__cabecera">
          <h2>Punto de Venta</h2>
          <div class="buscador">
            <span class="material-icons-round">search</span>
            <input
              type="text"
              placeholder="Buscar producto..."
              [(ngModel)]="terminoBusqueda"
            />
          </div>
        </div>

        <div class="pos-productos-grid">
          @for (prod of productosFiltrados(); track prod.id) {
            <button
              class="pos-producto"
              [class.pos-producto--sin-stock]="prod.stock === 0"
              (click)="agregarAlCarrito(prod)"
              [disabled]="prod.stock === 0"
            >
              <div class="pos-producto__icono">
                <span class="material-icons-round">inventory_2</span>
              </div>
              <div class="pos-producto__nombre">{{ prod.nombre }}</div>
              <div class="pos-producto__precio">S/ {{ prod.precio | number:'1.2-2' }}</div>
              <div class="pos-producto__stock" [class.stock-bajo]="prod.stock < 5">
                Stock: {{ prod.stock }}
              </div>
            </button>
          }
        </div>
      </div>

      <!-- Panel derecho: carrito y cobro -->
      <div class="pos-carrito">

        <!-- Encabezado carrito -->
        <div class="pos-carrito__cabecera">
          <div class="d-flex items-center gap-1">
            <span class="material-icons-round">shopping_cart</span>
            <h3>Carrito ({{ totalItems() }} ítem{{ totalItems() !== 1 ? 's' : '' }})</h3>
          </div>
          <button class="btn btn--fantasma btn--sm" (click)="limpiarCarrito()" [disabled]="carrito().length === 0">
            <span class="material-icons-round">delete_sweep</span>
          </button>
        </div>

        <!-- Cliente -->
        <div class="pos-cliente">
          <span class="material-icons-round">person</span>
          <select class="pos-cliente__select">
            <option value="">Cliente: Consumidor Final</option>
            <option>María García</option>
            <option>Carlos Pérez</option>
            <option>Empresa XYZ SAC</option>
          </select>
        </div>

        <!-- Items del carrito -->
        <div class="pos-items">
          @for (item of carrito(); track item.producto.id; let i = $index) {
            <div class="pos-item">
              <div class="pos-item__info">
                <span class="pos-item__nombre">{{ item.producto.nombre }}</span>
                <span class="pos-item__precio">S/ {{ item.producto.precio | number:'1.2-2' }}</span>
              </div>
              <div class="pos-item__controles">
                <button class="btn-cantidad" (click)="decrementar(i)">
                  <span class="material-icons-round">remove</span>
                </button>
                <span class="pos-item__cantidad">{{ item.cantidad }}</span>
                <button class="btn-cantidad" (click)="incrementar(i)">
                  <span class="material-icons-round">add</span>
                </button>
                <span class="pos-item__subtotal">S/ {{ item.subtotal | number:'1.2-2' }}</span>
                <button class="btn-cantidad btn-cantidad--peligro" (click)="eliminarItem(i)">
                  <span class="material-icons-round">close</span>
                </button>
              </div>
            </div>
          } @empty {
            <div class="pos-carrito-vacio">
              <span class="material-icons-round">shopping_cart</span>
              <p>El carrito está vacío</p>
              <p class="text-sm">Haz clic en un producto para agregarlo</p>
            </div>
          }
        </div>

        <!-- Resumen de cobro -->
        <div class="pos-cobro">
          <div class="cobro-linea">
            <span>Subtotal</span>
            <span>S/ {{ subtotal() | number:'1.2-2' }}</span>
          </div>
          <div class="cobro-linea">
            <span>Descuento</span>
            <div class="d-flex items-center gap-1">
              <span>- S/</span>
              <input type="number" [(ngModel)]="descuento" class="input-descuento" min="0" step="0.50" />
            </div>
          </div>
          <div class="cobro-linea cobro-linea--igv">
            <span>IGV (18%)</span>
            <span>S/ {{ igv() | number:'1.2-2' }}</span>
          </div>
          <div class="cobro-linea cobro-linea--total">
            <span>TOTAL</span>
            <span>S/ {{ total() | number:'1.2-2' }}</span>
          </div>

          <!-- Tipo de pago -->
          <div class="tipo-pago">
            @for (tipo of tiposPago; track tipo.valor) {
              <button
                class="tipo-pago__btn"
                [class.tipo-pago__btn--activo]="tipoPagoSeleccionado() === tipo.valor"
                (click)="tipoPagoSeleccionado.set(tipo.valor)"
              >
                <span class="material-icons-round">{{ tipo.icono }}</span>
                {{ tipo.etiqueta }}
              </button>
            }
          </div>

          <button
            class="btn btn--primario btn--lg w-full"
            [disabled]="carrito().length === 0"
            (click)="procesarVenta()"
          >
            <span class="material-icons-round">point_of_sale</span>
            Cobrar S/ {{ total() | number:'1.2-2' }}
          </button>
        </div>
      </div>

    </div>
  `,
  styles: [`
    :host { display: block; height: calc(100vh - var(--header-altura) - 3.5rem); }

    .pos-layout {
      display: grid;
      grid-template-columns: 1fr 360px;
      gap: 1.25rem;
      height: 100%;
    }

    /* ── Catálogo ── */
    .pos-catalogo {
      background: var(--fondo-tarjeta);
      border: 1px solid var(--borde-color);
      border-radius: var(--borde-radio-lg);
      display: flex; flex-direction: column;
      overflow: hidden;
      box-shadow: var(--sombra-sm);

      &__cabecera {
        padding: 1.125rem 1.25rem;
        border-bottom: 1px solid var(--borde-color);
        display: flex; align-items: center; justify-content: space-between; gap: 1rem;
        flex-wrap: wrap;
        h2 { font-size: var(--fuente-tamano-lg); font-weight: 700; }
      }
    }

    .pos-productos-grid {
      flex: 1;
      overflow-y: auto;
      padding: 1rem;
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
      gap: 0.75rem;
      align-content: start;
    }

    .pos-producto {
      background: var(--fondo-app);
      border: 1.5px solid var(--borde-color);
      border-radius: var(--borde-radio-lg);
      padding: 1rem;
      text-align: center;
      cursor: pointer;
      transition: all var(--transicion);
      display: flex; flex-direction: column; align-items: center; gap: 0.375rem;

      &:hover:not(:disabled) {
        border-color: var(--color-primario);
        background: var(--color-primario-bg);
        transform: translateY(-2px);
        box-shadow: var(--sombra-md);
      }
      &--sin-stock { opacity: 0.4; cursor: not-allowed; }
      &__icono {
        width: 44px; height: 44px;
        border-radius: var(--borde-radio);
        background: var(--color-primario-bg);
        display: flex; align-items: center; justify-content: center;
        .material-icons-round { font-size: 22px; color: var(--color-primario); }
      }
      &__nombre { font-size: var(--fuente-tamano-xs); font-weight: 600; line-height: 1.3; text-align: center; }
      &__precio { font-size: var(--fuente-tamano-sm); font-weight: 700; color: var(--color-primario); }
      &__stock { font-size: 0.7rem; color: var(--texto-terciario); }
    }

    .stock-bajo { color: var(--color-advertencia) !important; }

    /* ── Carrito ── */
    .pos-carrito {
      background: var(--fondo-tarjeta);
      border: 1px solid var(--borde-color);
      border-radius: var(--borde-radio-lg);
      display: flex; flex-direction: column;
      overflow: hidden;
      box-shadow: var(--sombra-sm);

      &__cabecera {
        padding: 1rem 1.25rem;
        border-bottom: 1px solid var(--borde-color);
        display: flex; align-items: center; justify-content: space-between;
        h3 { font-size: var(--fuente-tamano-base); font-weight: 600; }
        .material-icons-round { font-size: 20px; color: var(--color-primario); }
      }
    }

    .pos-cliente {
      padding: 0.75rem 1rem;
      border-bottom: 1px solid var(--borde-color);
      display: flex; align-items: center; gap: 0.5rem;
      .material-icons-round { font-size: 18px; color: var(--texto-terciario); }
      &__select {
        flex: 1; border: none; background: transparent; outline: none;
        font-size: var(--fuente-tamano-sm); color: var(--texto-primario);
        font-family: var(--fuente-base); cursor: pointer;
      }
    }

    .pos-items {
      flex: 1; overflow-y: auto; padding: 0.5rem;
    }

    .pos-item {
      padding: 0.625rem 0.75rem;
      border-radius: var(--borde-radio);
      transition: background var(--transicion);
      &:hover { background: var(--fondo-app); }

      &__info {
        display: flex; justify-content: space-between;
        margin-bottom: 0.375rem;
      }
      &__nombre { font-size: var(--fuente-tamano-sm); font-weight: 500; }
      &__precio { font-size: var(--fuente-tamano-xs); color: var(--texto-secundario); }
      &__controles { display: flex; align-items: center; gap: 0.375rem; }
      &__cantidad { font-size: var(--fuente-tamano-sm); font-weight: 600; min-width: 24px; text-align: center; }
      &__subtotal { font-size: var(--fuente-tamano-sm); font-weight: 700; color: var(--color-primario); margin-left: auto; }
    }

    .btn-cantidad {
      width: 26px; height: 26px;
      border-radius: 6px; border: 1px solid var(--borde-color);
      background: var(--fondo-tarjeta); cursor: pointer;
      display: flex; align-items: center; justify-content: center;
      transition: all var(--transicion); color: var(--texto-secundario);
      .material-icons-round { font-size: 14px; }
      &:hover { border-color: var(--color-primario); color: var(--color-primario); }
      &--peligro:hover { border-color: var(--color-peligro); color: var(--color-peligro); }
    }

    .pos-carrito-vacio {
      display: flex; flex-direction: column; align-items: center;
      justify-content: center; height: 100%; gap: 0.5rem;
      color: var(--texto-terciario); padding: 2rem;
      .material-icons-round { font-size: 40px; opacity: 0.4; }
      p { font-size: var(--fuente-tamano-sm); text-align: center; }
    }

    /* ── Cobro ── */
    .pos-cobro {
      padding: 1rem;
      border-top: 1px solid var(--borde-color);
      background: var(--fondo-app);
    }

    .cobro-linea {
      display: flex; justify-content: space-between; align-items: center;
      padding: 0.375rem 0;
      font-size: var(--fuente-tamano-sm); color: var(--texto-secundario);
      &--igv { border-top: 1px dashed var(--borde-color); margin-top: 0.25rem; padding-top: 0.625rem; }
      &--total {
        font-size: 1.125rem; font-weight: 700; color: var(--texto-primario);
        padding: 0.75rem 0; border-top: 2px solid var(--borde-color);
        margin-top: 0.25rem;
      }
    }

    .input-descuento {
      width: 70px; padding: 0.2rem 0.5rem;
      border: 1px solid var(--borde-color); border-radius: var(--borde-radio-sm);
      font-size: var(--fuente-tamano-sm); outline: none; text-align: right;
      font-family: var(--fuente-base);
      &:focus { border-color: var(--color-primario); }
    }

    .tipo-pago {
      display: flex; gap: 0.5rem; margin-bottom: 0.875rem;
      &__btn {
        flex: 1; padding: 0.5rem; border-radius: var(--borde-radio);
        border: 1.5px solid var(--borde-color); background: var(--fondo-tarjeta);
        cursor: pointer; font-size: 0.7rem; color: var(--texto-secundario);
        display: flex; flex-direction: column; align-items: center; gap: 0.25rem;
        transition: all var(--transicion); font-family: var(--fuente-base);
        .material-icons-round { font-size: 18px; }
        &--activo {
          border-color: var(--color-primario); background: var(--color-primario-bg);
          color: var(--color-primario);
        }
        &:hover:not(&--activo) { border-color: var(--color-primario-claro); }
      }
    }
  `],
})
export class PuntoDeVentaComponent {
  terminoBusqueda = '';
  descuento = 0;
  readonly tipoPagoSeleccionado = signal<string>('efectivo');
  readonly carrito = signal<ItemCarrito[]>([]);

  readonly tiposPago = [
    { valor: 'efectivo', etiqueta: 'Efectivo', icono: 'payments' },
    { valor: 'tarjeta', etiqueta: 'Tarjeta', icono: 'credit_card' },
    { valor: 'transferencia', etiqueta: 'Transf.', icono: 'account_balance' },
  ];

  readonly catalogoProductos: ProductoPOS[] = [
    { id: '1', codigo: 'P001', nombre: 'Laptop HP 15"', precio: 1200, stock: 15 },
    { id: '2', codigo: 'P002', nombre: 'Mouse Inalámbrico', precio: 49.9, stock: 3 },
    { id: '3', codigo: 'P003', nombre: 'Teclado Mecánico', precio: 150, stock: 8 },
    { id: '4', codigo: 'P004', nombre: 'Monitor 27"', precio: 499, stock: 2 },
    { id: '5', codigo: 'P005', nombre: 'Audífonos BT', precio: 89.9, stock: 20 },
    { id: '6', codigo: 'P006', nombre: 'Webcam HD', precio: 65, stock: 5 },
    { id: '7', codigo: 'P007', nombre: 'USB Hub 7P', precio: 35, stock: 30 },
    { id: '8', codigo: 'P008', nombre: 'SSD 1TB', precio: 160, stock: 10 },
  ];

  readonly productosFiltrados = computed(() => {
    const t = this.terminoBusqueda.toLowerCase();
    if (!t) return this.catalogoProductos;
    return this.catalogoProductos.filter(
      (p) => p.nombre.toLowerCase().includes(t) || p.codigo.toLowerCase().includes(t),
    );
  });

  readonly totalItems = computed(() =>
    this.carrito().reduce((acc, i) => acc + i.cantidad, 0),
  );
  readonly subtotal = computed(() =>
    this.carrito().reduce((acc, i) => acc + i.subtotal, 0),
  );
  readonly igv = computed(() => (this.subtotal() - this.descuento) * 0.18);
  readonly total = computed(() => this.subtotal() - this.descuento + this.igv());

  agregarAlCarrito(producto: ProductoPOS): void {
    this.carrito.update((lista) => {
      const existente = lista.find((i) => i.producto.id === producto.id);
      if (existente) {
        return lista.map((i) =>
          i.producto.id === producto.id
            ? { ...i, cantidad: i.cantidad + 1, subtotal: (i.cantidad + 1) * i.producto.precio }
            : i,
        );
      }
      return [...lista, { producto, cantidad: 1, subtotal: producto.precio }];
    });
  }

  incrementar(index: number): void {
    this.carrito.update((lista) =>
      lista.map((item, i) =>
        i === index
          ? { ...item, cantidad: item.cantidad + 1, subtotal: (item.cantidad + 1) * item.producto.precio }
          : item,
      ),
    );
  }

  decrementar(index: number): void {
    this.carrito.update((lista) =>
      lista
        .map((item, i) =>
          i === index
            ? { ...item, cantidad: item.cantidad - 1, subtotal: (item.cantidad - 1) * item.producto.precio }
            : item,
        )
        .filter((item) => item.cantidad > 0),
    );
  }

  eliminarItem(index: number): void {
    this.carrito.update((lista) => lista.filter((_, i) => i !== index));
  }

  limpiarCarrito(): void {
    this.carrito.set([]);
    this.descuento = 0;
  }

  procesarVenta(): void {
    alert(`Venta procesada por S/ ${this.total().toFixed(2)} - Pago: ${this.tipoPagoSeleccionado()}`);
    this.limpiarCarrito();
  }
}
