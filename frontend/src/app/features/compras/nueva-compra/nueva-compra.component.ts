import { Component, signal, computed, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import { RouterLink, Router } from '@angular/router';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatOptionModule } from '@angular/material/core';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { catchError } from 'rxjs/operators';
import { EMPTY } from 'rxjs';
import { ComprasService } from '../../../core/services/compras.service';
import { ProveedoresService, Proveedor } from '../../../core/services/proveedores.service';
import { ProductosService, Producto } from '../../../core/services/productos.service';

interface ItemCompra {
  productoId: string;
  nombre: string;
  cantidad: number;
  precioUnitario: number;
  subtotal: number;
}

@Component({
  selector: 'app-nueva-compra',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    FormsModule,
    RouterLink,
    MatTableModule,
    MatButtonModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatOptionModule,
    MatTooltipModule,
    MatSnackBarModule,
  ],
  templateUrl: './nueva-compra.component.html',
  styleUrl: './nueva-compra.component.scss',
})
export class NuevaCompraComponent implements OnInit {
  readonly hoy = new Date().toISOString().split('T')[0];
  readonly items = signal<ItemCompra[]>([]);
  readonly columnasItems = ['nombre', 'cantidad', 'precioUnitario', 'subtotal', 'eliminar'];

  readonly proveedores = signal<Proveedor[]>([]);
  readonly productos = signal<Producto[]>([]);
  readonly cargando = signal(false);

  // Variables de control vinculadas con ngModel
  proveedorSeleccionadoId = '';
  observacion = '';
  private readonly _terminoBusquedaProducto = signal('');

  get terminoBusquedaProducto() {
    return this._terminoBusquedaProducto();
  }

  set terminoBusquedaProducto(value: string) {
    this._terminoBusquedaProducto.set(value);
  }

  // Cálculos reactivos con Signals
  readonly subtotal = computed(() =>
    this.items().reduce((acc, item) => acc + item.subtotal, 0),
  );
  readonly igv = computed(() => this.subtotal() * 0.18);
  readonly total = computed(() => this.subtotal() + this.igv());

  // Filtro reactivo basado en el término de búsqueda
  readonly productosFiltrados = computed(() => {
    const t = this._terminoBusquedaProducto().trim().toLowerCase();
    if (!t) return [];
    return this.productos().filter(
      (p) => p.nombre.toLowerCase().includes(t) || p.codigo.toLowerCase().includes(t),
    );
  });

  constructor(
    private comprasService: ComprasService,
    private proveedoresService: ProveedoresService,
    private productosService: ProductosService,
    private snackBar: MatSnackBar,
    private router: Router,
  ) {}

  ngOnInit(): void {
    // Cargar proveedores al iniciar
    this.proveedoresService.obtenerTodos()
      .pipe(catchError(() => {
          this.snackBar.open('Error al cargar proveedores', 'Cerrar', { duration: 3000 });
          return EMPTY;
      }))
      .subscribe((lista) => this.proveedores.set(lista));

    // Cargar productos al iniciar (limite 100 para búsqueda en memoria)
    this.productosService.obtenerTodos(1, 100)
      .pipe(catchError(() => {
          this.snackBar.open('Error al cargar productos', 'Cerrar', { duration: 3000 });
          return EMPTY;
      }))
      .subscribe((resultado) => this.productos.set(resultado.datos));
  }

  agregarItem(): void {
    const query = this._terminoBusquedaProducto().trim().toLowerCase();
    if (!query) return;

    const producto = this.productosFiltrados()[0];
    
    if (!producto) {
      this.snackBar.open('Producto no encontrado', 'Cerrar', { duration: 2000 });
      return;
    }

    const yaExiste = this.items().find((i) => i.productoId === producto.id);

    if (yaExiste) {
      this.items.update((lista) =>
        lista.map((i) =>
          i.productoId === producto.id
            ? { ...i, cantidad: i.cantidad + 1, subtotal: (i.cantidad + 1) * i.precioUnitario }
            : i,
        ),
      );
    } else {
      this.items.update((lista) => [
        ...lista,
        {
          productoId: producto.id,
          nombre: producto.nombre,
          cantidad: 1,
          precioUnitario: producto.precio_compra,
          subtotal: producto.precio_compra,
        },
      ]);
    }

    // Limpiar buscador después de agregar
    this._terminoBusquedaProducto.set('');
  }

  actualizarCantidad(index: number, event: Event): void {
    const cantidad = +(event.target as HTMLInputElement).value;
    if (cantidad < 1) return;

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
    if (precio < 0) return;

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

  registrarCompra(): void {
    if (!this.proveedorSeleccionadoId) {
      this.snackBar.open('Debes seleccionar un proveedor', 'Cerrar', { duration: 2500 });
      return;
    }

    if (this.items().length === 0) {
      this.snackBar.open('Agrega al menos un producto a la lista', 'Cerrar', { duration: 2500 });
      return;
    }

    this.cargando.set(true);

    const data = {
      proveedor_id: this.proveedorSeleccionadoId,
      items: this.items().map((item) => ({
        producto_id: item.productoId,
        cantidad: item.cantidad,
        precio_unitario: item.precioUnitario,
      })),
      observacion: this.observacion || undefined,
    };

    this.comprasService.registrar(data)
      .pipe(catchError((err) => {
          this.cargando.set(false);
          const mensaje = err?.error?.mensaje ?? 'Error en el servidor';
          this.snackBar.open(mensaje, 'Cerrar', { duration: 4000 });
          return EMPTY;
      }))
      .subscribe(() => {
        this.cargando.set(false);
        this.snackBar.open('Compra registrada con éxito', 'Cerrar', { duration: 3000 });
        this.router.navigate(['/dashboard/compras/historial']);
      });
  }
}