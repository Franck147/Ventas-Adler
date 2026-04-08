import { Component, signal, OnInit, ViewChild } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { MatTableModule } from '@angular/material/table';
import { MatPaginatorModule, MatPaginator } from '@angular/material/paginator';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatOptionModule } from '@angular/material/core';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';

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
  imports: [
    CommonModule,
    RouterLink,
    MatTableModule,
    MatPaginatorModule,
    MatButtonModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatOptionModule,
    MatTooltipModule,
    MatSnackBarModule,
  ],
  templateUrl: './lista-productos.component.html',
  styleUrl: './lista-productos.component.scss',
})
export class ListaProductosComponent implements OnInit {
  @ViewChild(MatPaginator) paginator!: MatPaginator;

  readonly columnas = ['codigo', 'nombre', 'categoria', 'stock', 'precioCompra', 'precioVenta', 'estado', 'acciones'];
  readonly productos = signal<Producto[]>([]);
  readonly productosFiltrados = signal<Producto[]>([]);
  readonly paginaActual = signal(1);
  readonly totalPaginas = signal([1, 2, 3]);

  constructor(private snackBar: MatSnackBar) {}

  ngOnInit(): void {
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

  exportar(): void {
    this.snackBar.open('Exportando productos...', 'Cerrar', { duration: 3000 });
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

  filtrarCategoriaSelect(cat: string): void {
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
      this.snackBar.open('Producto eliminado', 'Cerrar', { duration: 3000 });
    }
  }
}
