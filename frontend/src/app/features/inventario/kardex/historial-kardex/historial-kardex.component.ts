import { Component, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MatTableModule } from '@angular/material/table';
import { MatPaginatorModule } from '@angular/material/paginator';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatOptionModule } from '@angular/material/core';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { catchError, EMPTY } from 'rxjs';
import { KardexService } from '../../../../core/services/kardex.service';

interface MovimientoKardex {
  id: string;
  productoId: string;
  fecha: string;
  producto: string;
  tipo: 'entrada' | 'salida' | 'ajuste';
  cantidad: number;
  precioUnitario: number;
  total: number;
  referencia: string;
  tipoReferencia: string;
}

/** Historial general de movimientos del Kardex */
@Component({
  selector: 'app-historial-kardex',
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
    MatSnackBarModule,
  ],
  templateUrl: './historial-kardex.component.html',
  styleUrl: './historial-kardex.component.scss',
})
export class HistorialKardexComponent implements OnInit {
  readonly columnas = ['fecha', 'producto', 'tipo', 'cantidad', 'precioUnitario', 'total', 'referencia'];
  readonly movimientos = signal<MovimientoKardex[]>([]);
  readonly movimientosFiltrados = signal<MovimientoKardex[]>([]);
  readonly totalEntradas = signal(0);
  readonly totalSalidas = signal(0);
  readonly totalAjustes = signal(0);
  readonly cargando = signal(false);

  constructor(
    private snackBar: MatSnackBar,
    private kardexService: KardexService,
  ) {}

  ngOnInit(): void {
    this.cargando.set(true);
    this.kardexService.obtenerHistorial(1, 100).pipe(
      catchError(() => {
        this.snackBar.open('Error al cargar el historial de Kardex', 'Cerrar', { duration: 4000 });
        this.cargando.set(false);
        return EMPTY;
      }),
    ).subscribe((paginado) => {
      const mapped: MovimientoKardex[] = paginado.datos.map((m) => ({
        id: m.id,
        productoId: m.producto_id,
        fecha: m.creado_en ? new Date(m.creado_en).toLocaleString('es-PE') : '',
        producto: m.productos?.nombre ?? '',
        tipo: m.tipo_movimiento,
        cantidad: m.cantidad,
        precioUnitario: m.precio_unitario,
        total: m.cantidad * m.precio_unitario,
        referencia: m.observacion ?? '',
        tipoReferencia: m.tipo_referencia ?? '',
      }));
      this.movimientos.set(mapped);
      this.movimientosFiltrados.set(mapped);
      this.recalcularTotales(mapped);
      this.cargando.set(false);
    });
  }

  private recalcularTotales(datos: MovimientoKardex[]): void {
    this.totalEntradas.set(datos.filter((m) => m.tipo === 'entrada').length);
    this.totalSalidas.set(datos.filter((m) => m.tipo === 'salida').length);
    this.totalAjustes.set(datos.filter((m) => m.tipo === 'ajuste').length);
  }

  filtrarTipo(tipo: string): void {
    const base = this.movimientos();
    if (!tipo) {
      this.movimientosFiltrados.set(base);
    } else {
      this.movimientosFiltrados.set(base.filter((m) => m.tipo === tipo));
    }
  }

  exportar(): void {
    this.snackBar.open('Exportando historial...', 'Cerrar', { duration: 3000 });
  }
}
