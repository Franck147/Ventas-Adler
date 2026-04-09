import { Component, signal, OnInit, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { MatTableModule } from '@angular/material/table';
import { MatPaginatorModule } from '@angular/material/paginator';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatOptionModule, MatNativeDateModule } from '@angular/material/core';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { catchError } from 'rxjs/operators';
import { EMPTY } from 'rxjs';
import { VentasService } from '../../../core/services/ventas.service';

interface Venta {
  id: string;
  numero: string;
  fecha: string;
  cliente: string;
  items: number;
  subtotal: number;
  total: number;
  tipoPago: 'efectivo' | 'tarjeta' | 'transferencia';
  estado: 'completada' | 'anulada';
}

/** Historial de comprobantes de venta */
@Component({
  selector: 'app-historial-ventas',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    FormsModule,
    MatTableModule,
    MatPaginatorModule,
    MatButtonModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatOptionModule,
    MatTooltipModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatSnackBarModule,
  ],
  templateUrl: './historial-ventas.component.html',
  styleUrl: './historial-ventas.component.scss',
})
export class HistorialVentasComponent implements OnInit {
  private readonly _ventas = signal<Venta[]>([]);
  readonly ventasFiltradas = signal<Venta[]>([]);
  readonly columnas = ['numero', 'fecha', 'cliente', 'items', 'subtotal', 'total', 'tipoPago', 'estado', 'acciones'];

  // Estado de filtros
  private textoBusqueda = '';
  private tipoPagoFiltro = '';
  fechaDesde: Date | null = null;
  fechaHasta: Date | null = null;

  readonly kpis = computed(() => {
    const todas = this._ventas();
    const completadas = todas.filter((v) => v.estado === 'completada');
    const totalRecaudado = completadas.reduce((a, v) => a + v.total, 0);
    return [
      { titulo: 'Ventas hoy', valor: todas.length.toString(), color: '#6366f1' },
      { titulo: 'Total recaudado', valor: `S/ ${totalRecaudado.toFixed(2)}`, color: '#22c55e' },
      { titulo: 'Ticket promedio', valor: `S/ ${completadas.length ? (totalRecaudado / completadas.length).toFixed(2) : '0.00'}`, color: '#f59e0b' },
      { titulo: 'Ventas anuladas', valor: todas.filter((v) => v.estado === 'anulada').length.toString(), color: '#ef4444' },
    ];
  });

  constructor(
    private ventasService: VentasService,
    private snackBar: MatSnackBar,
  ) {}

  ngOnInit(): void {
    this.ventasService.obtenerHistorial(1, 50)
      .pipe(
        catchError(() => {
          this.snackBar.open('Error al cargar el historial de ventas', 'Cerrar', {
            duration: 4000,
            panelClass: ['snack-error'],
          });
          return EMPTY;
        }),
      )
      .subscribe((resultado) => {
        const datos: Venta[] = resultado.datos.map((v) => ({
          id: v.id,
          numero: v.numero_venta ?? '',
          fecha: v.creado_en
            ? new Date(v.creado_en).toLocaleDateString('es-PE', { day: '2-digit', month: '2-digit', year: 'numeric' }) +
              ' ' +
              new Date(v.creado_en).toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit' })
            : '',
          cliente: v.usuarios?.nombre ?? 'Consumidor Final',
          items: v.detalles_venta?.length ?? 0,
          subtotal: v.subtotal,
          total: v.total,
          tipoPago: v.tipo_pago,
          estado: v.estado === 'anulada' ? 'anulada' : 'completada',
        }));
        this._ventas.set(datos);
        this.ventasFiltradas.set(datos);
      });
  }

  private aplicarFiltros(): void {
    this.ventasFiltradas.set(
      this._ventas().filter((v) => {
        const texto = this.textoBusqueda;
        const coincideTexto = !texto ||
          v.numero.toLowerCase().includes(texto) ||
          v.cliente.toLowerCase().includes(texto);
        const coincidePago = !this.tipoPagoFiltro || v.tipoPago === this.tipoPagoFiltro;
        return coincideTexto && coincidePago;
      }),
    );
  }

  filtrarTexto(event: Event): void {
    this.textoBusqueda = (event.target as HTMLInputElement).value.toLowerCase();
    this.aplicarFiltros();
  }

  filtrarTipoPago(tipo: string): void {
    this.tipoPagoFiltro = tipo;
    this.aplicarFiltros();
  }
}
