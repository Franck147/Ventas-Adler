import { Component, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { MatTableModule } from '@angular/material/table';
import { MatPaginatorModule } from '@angular/material/paginator';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { catchError } from 'rxjs/operators';
import { EMPTY } from 'rxjs';
import { ComprasService } from '../../../core/services/compras.service';

interface Compra {
  id: string;
  numero: string;
  fecha: string;
  proveedor: string;
  items: number;
  total: number;
  estado: 'completada' | 'pendiente' | 'anulada';
}

/** Historial de facturas y órdenes de compra */
@Component({
  selector: 'app-historial-compras',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    FormsModule,
    MatTableModule,
    MatPaginatorModule,
    MatButtonModule,
    MatIconModule,
    MatTooltipModule,
    MatFormFieldModule,
    MatInputModule,
    MatSnackBarModule,
  ],
  templateUrl: './historial-compras.component.html',
  styleUrl: './historial-compras.component.scss',
})
export class HistorialComprasComponent implements OnInit {
  private readonly _compras = signal<Compra[]>([]);
  readonly compras = signal<Compra[]>([]);
  readonly totalMes = signal(0);
  readonly columnas = ['numero', 'fecha', 'proveedor', 'items', 'total', 'estado', 'acciones'];

  // Estado de filtro
  private textoBusqueda = '';

  constructor(
    private comprasService: ComprasService,
    private snackBar: MatSnackBar,
  ) {}

  ngOnInit(): void {
    this.comprasService.obtenerHistorial(1, 50)
      .pipe(
        catchError(() => {
          this.snackBar.open('Error al cargar el historial de compras', 'Cerrar', {
            duration: 4000,
            panelClass: ['snack-error'],
          });
          return EMPTY;
        }),
      )
      .subscribe((resultado) => {
        const datos: Compra[] = resultado.datos.map((c) => ({
          id: c.id,
          numero: c.numero_compra ?? '',
          fecha: c.creado_en
            ? new Date(c.creado_en).toLocaleDateString('es-PE', { day: '2-digit', month: '2-digit', year: 'numeric' }) +
              ' ' +
              new Date(c.creado_en).toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit' })
            : '',
          proveedor: c.proveedores?.nombre ?? '',
          items: c.detalles_compra?.length ?? 0,
          total: c.total,
          estado: c.estado === 'cancelada' ? 'anulada' : c.estado,
        }));
        this._compras.set(datos);
        this.compras.set(datos);
        this.totalMes.set(
          datos.filter((c) => c.estado === 'completada').reduce((acc, c) => acc + c.total, 0),
        );
      });
  }

  private aplicarFiltros(): void {
    const texto = this.textoBusqueda;
    this.compras.set(
      this._compras().filter((c) =>
        !texto ||
        c.numero.toLowerCase().includes(texto) ||
        c.proveedor.toLowerCase().includes(texto),
      ),
    );
  }

  filtrarTexto(event: Event): void {
    this.textoBusqueda = (event.target as HTMLInputElement).value.toLowerCase();
    this.aplicarFiltros();
  }
}
