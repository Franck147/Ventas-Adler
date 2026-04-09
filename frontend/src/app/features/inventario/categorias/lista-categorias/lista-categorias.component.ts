import { Component, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { catchError, EMPTY } from 'rxjs';
import { CategoriasService } from '../../../../core/services/categorias.service';

interface CategoriaVista {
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
  imports: [
    CommonModule,
    RouterLink,
    MatButtonModule,
    MatIconModule,
    MatTooltipModule,
    MatSnackBarModule,
    MatProgressSpinnerModule,
  ],
  templateUrl: './lista-categorias.component.html',
  styleUrl: './lista-categorias.component.scss',
})
export class ListaCategoriasComponent implements OnInit {
  readonly categorias = signal<CategoriaVista[]>([]);
  readonly cargando = signal(false);

  constructor(
    private snackBar: MatSnackBar,
    private categoriasService: CategoriasService,
  ) {}

  ngOnInit(): void {
    this.cargarCategorias();
  }

  cargarCategorias(): void {
    this.cargando.set(true);
    this.categoriasService
      .obtenerTodas()
      .pipe(
        catchError(() => {
          this.snackBar.open('Error al cargar categorías', 'Cerrar', {
            duration: 4000,
            panelClass: 'snack-error',
          });
          this.cargando.set(false);
          return EMPTY;
        }),
      )
      .subscribe((datos) => {
        const vista: CategoriaVista[] = datos.map((c) => ({
          id: c.id,
          nombre: c.nombre,
          descripcion: c.descripcion ?? '',
          totalProductos: c.productos?.[0]?.count ?? 0,
          activo: c.activo,
        }));
        this.categorias.set(vista);
        this.cargando.set(false);
      });
  }

  eliminar(id: string): void {
    if (confirm('¿Estás seguro de eliminar esta categoría?')) {
      this.categoriasService
        .eliminar(id)
        .pipe(
          catchError(() => {
            this.snackBar.open('Error al eliminar la categoría', 'Cerrar', {
              duration: 4000,
              panelClass: 'snack-error',
            });
            return EMPTY;
          }),
        )
        .subscribe(() => {
          this.snackBar.open('Categoría eliminada', 'Cerrar', { duration: 3000 });
          this.cargarCategorias();
        });
    }
  }
}
