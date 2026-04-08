import { Component, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';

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
  imports: [
    CommonModule,
    FormsModule,
    MatButtonModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
    MatTooltipModule,
    MatSnackBarModule,
  ],
  templateUrl: './punto-de-venta.component.html',
  styleUrl: './punto-de-venta.component.scss',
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

  constructor(private snackBar: MatSnackBar) {}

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
    this.snackBar.open(
      `Venta procesada por S/ ${this.total().toFixed(2)} — Pago: ${this.tipoPagoSeleccionado()}`,
      'Cerrar',
      { duration: 4000, panelClass: ['snack-exito'] },
    );
    this.limpiarCarrito();
  }
}
