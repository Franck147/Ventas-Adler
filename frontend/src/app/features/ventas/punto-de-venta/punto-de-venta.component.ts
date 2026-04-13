import { Component, signal, computed, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { catchError } from 'rxjs/operators';
import { EMPTY } from 'rxjs';
import { VentasService } from '../../../core/services/ventas.service';
import { ProductosService } from '../../../core/services/productos.service';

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
export class PuntoDeVentaComponent implements OnInit {
  terminoBusqueda = '';
  descuento = 0;
  readonly tipoPagoSeleccionado = signal<string>('efectivo');
  readonly carrito = signal<ItemCarrito[]>([]);

  readonly tiposPago = [
    { valor: 'efectivo', etiqueta: 'Efectivo', icono: 'payments' },
    { valor: 'tarjeta', etiqueta: 'Tarjeta', icono: 'credit_card' },
    { valor: 'transferencia', etiqueta: 'Transf.', icono: 'account_balance' },
  ];

  private readonly _catalogoProductos = signal<ProductoPOS[]>([]);

  constructor(
    private snackBar: MatSnackBar,
    private ventasService: VentasService,
    private productosService: ProductosService,
  ) {}

  ngOnInit(): void {
    this.productosService.obtenerTodos(1, 100)
      .pipe(
        catchError(() => {
          this.snackBar.open('Error al cargar los productos', 'Cerrar', {
            duration: 4000,
            panelClass: ['snack-error'],
          });
          return EMPTY;
        }),
      )
      .subscribe((resultado) => {
        const lista: ProductoPOS[] = resultado.datos.map((p) => ({
          id: p.id,
          codigo: p.codigo,
          nombre: p.nombre,
          precio: p.precio_venta,
          stock: p.stock,
        }));
        this._catalogoProductos.set(lista);
      });
  }

  readonly productosFiltrados = computed(() => {
    const t = this.terminoBusqueda.toLowerCase();
    if (!t) return this._catalogoProductos();
    return this._catalogoProductos().filter(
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
    if (this.carrito().length === 0) return;

    const dto = {
      items: this.carrito().map((item) => ({
        producto_id: item.producto.id,
        cantidad: item.cantidad,
        precio_unitario: item.producto.precio,
      })),
      tipo_pago: this.tipoPagoSeleccionado(),
      descuento: this.descuento || undefined,
    };

    this.ventasService.registrar(dto)
      .pipe(
        catchError((err) => {
          const mensaje = err?.error?.mensaje ?? 'Error al registrar la venta';
          this.snackBar.open(mensaje, 'Cerrar', {
            duration: 4000,
            panelClass: ['snack-error'],
          });
          return EMPTY;
        }),
      )
      .subscribe((respuesta) => {
        const numeroVenta = respuesta.venta?.numero ?? respuesta.venta?.numero_venta ?? '';
        this.snackBar.open(
          `Venta registrada${numeroVenta ? ' #' + numeroVenta : ''}`,
          'Cerrar',
          { duration: 4000, panelClass: ['snack-exito'] },
        );
        this.limpiarCarrito();
      });
  }
}
