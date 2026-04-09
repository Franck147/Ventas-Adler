import { Component, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MatTableModule } from '@angular/material/table';
import { MatPaginatorModule } from '@angular/material/paginator';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { catchError, EMPTY } from 'rxjs';
import { ProveedoresService, Proveedor } from '../../../../core/services/proveedores.service';

/** Listado de proveedores */
@Component({
  selector: 'app-lista-proveedores',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    MatTableModule,
    MatPaginatorModule,
    MatButtonModule,
    MatIconModule,
    MatTooltipModule,
    MatProgressSpinnerModule,
    MatSnackBarModule,
  ],
  templateUrl: './lista-proveedores.component.html',
  styleUrl: './lista-proveedores.component.scss',
})
export class ListaProveedoresComponent implements OnInit {
  readonly proveedores = signal<Proveedor[]>([]);
  readonly cargando = signal(false);
  readonly columnas = ['nombre', 'ruc', 'contacto', 'telefono', 'correo', 'totalCompras', 'ultimaCompra', 'acciones'];

  constructor(
    private proveedoresService: ProveedoresService,
    private snackBar: MatSnackBar,
  ) {}

  ngOnInit(): void {
    this.cargarProveedores();
  }

  cargarProveedores(): void {
    this.cargando.set(true);
    this.proveedoresService
      .obtenerTodos()
      .pipe(
        catchError(() => {
          this.snackBar.open('Error al cargar proveedores', 'Cerrar', {
            duration: 4000,
            panelClass: 'snack-error',
          });
          this.cargando.set(false);
          return EMPTY;
        }),
      )
      .subscribe((datos) => {
        this.proveedores.set(datos);
        this.cargando.set(false);
      });
  }

  eliminar(id: string): void {
    if (confirm('¿Estás seguro de eliminar este proveedor?')) {
      this.proveedoresService
        .eliminar(id)
        .pipe(
          catchError(() => {
            this.snackBar.open('Error al eliminar el proveedor', 'Cerrar', {
              duration: 4000,
              panelClass: 'snack-error',
            });
            return EMPTY;
          }),
        )
        .subscribe(() => {
          this.snackBar.open('Proveedor eliminado', 'Cerrar', { duration: 3000 });
          this.cargarProveedores();
        });
    }
  }
}
