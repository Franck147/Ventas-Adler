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
import { catchError, EMPTY, forkJoin } from 'rxjs';
import { ProductosService } from '../../../../core/services/productos.service';
import { CategoriasService, Categoria } from '../../../../core/services/categorias.service';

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
  readonly categorias = signal<string[]>([]);
  readonly paginaActual = signal(1);
  readonly totalPaginas = signal([1, 2, 3]);
  readonly cargando = signal(false);

  private textoBusqueda = '';
  private categoriaFiltro = '';
  private estadoFiltro = '';

  constructor(
    private snackBar: MatSnackBar,
    private productosService: ProductosService,
    private categoriasService: CategoriasService,
  ) {}

  ngOnInit(): void {
    this.cargarDatos();
  }

  private cargarDatos(): void {
    this.cargando.set(true);
    forkJoin({
      productos: this.productosService.obtenerTodos(1, 100),
      categorias: this.categoriasService.obtenerTodas(),
    }).pipe(
      catchError(() => {
        this.snackBar.open('Error al cargar los productos', 'Cerrar', { duration: 4000 });
        this.cargando.set(false);
        return EMPTY;
      }),
    ).subscribe(({ productos, categorias }) => {
      const mapped: Producto[] = productos.datos.map((p) => ({
        id: p.id,
        codigo: p.codigo,
        nombre: p.nombre,
        categoria: p.categorias?.nombre ?? '',
        stock: p.stock,
        stockMinimo: p.stock_minimo,
        precioCompra: p.precio_compra,
        precioVenta: p.precio_venta,
        activo: p.activo,
      }));
      this.productos.set(mapped);
      this.productosFiltrados.set(mapped);

      const cats = categorias
        .filter((c: Categoria) => c.activo)
        .map((c: Categoria) => c.nombre)
        .sort();
      this.categorias.set(cats);
      this.cargando.set(false);
    });
  }

  exportar(): void {
    this.snackBar.open('Exportando productos...', 'Cerrar', { duration: 3000 });
  }

  private aplicarFiltros(): void {
    this.productosFiltrados.set(
      this.productos().filter((p) => {
        const coincideTexto = !this.textoBusqueda ||
          p.nombre.toLowerCase().includes(this.textoBusqueda) ||
          p.codigo.toLowerCase().includes(this.textoBusqueda);
        const coincideCategoria = !this.categoriaFiltro || p.categoria === this.categoriaFiltro;
        const coincideEstado = !this.estadoFiltro ||
          (this.estadoFiltro === 'bajo' && p.stock <= p.stockMinimo) ||
          (this.estadoFiltro === 'normal' && p.stock > p.stockMinimo);
        return coincideTexto && coincideCategoria && coincideEstado;
      }),
    );
  }

  filtrar(event: Event): void {
    this.textoBusqueda = (event.target as HTMLInputElement).value.toLowerCase();
    this.aplicarFiltros();
  }

  filtrarCategoriaSelect(cat: string): void {
    this.categoriaFiltro = cat;
    this.aplicarFiltros();
  }

  filtrarEstadoSelect(estado: string): void {
    this.estadoFiltro = estado;
    this.aplicarFiltros();
  }

  cambiarPagina(pagina: number): void {
    this.paginaActual.set(pagina);
  }

  eliminar(id: string): void {
    if (confirm('¿Estás seguro de eliminar este producto?')) {
      this.productosService.eliminar(id).pipe(
        catchError(() => {
          this.snackBar.open('Error al eliminar el producto', 'Cerrar', { duration: 4000 });
          return EMPTY;
        }),
      ).subscribe(() => {
        this.snackBar.open('Producto eliminado', 'Cerrar', { duration: 3000 });
        this.cargarDatos();
      });
    }
  }
}
