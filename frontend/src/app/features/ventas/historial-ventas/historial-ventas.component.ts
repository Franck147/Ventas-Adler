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
import { MatDialogModule } from '@angular/material/dialog';
import { catchError } from 'rxjs/operators';
import { EMPTY } from 'rxjs';
import { VentasService, Venta as VentaApi } from '../../../core/services/ventas.service';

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
    MatDialogModule,
  ],
  templateUrl: './historial-ventas.component.html',
  styleUrl: './historial-ventas.component.scss',
})
export class HistorialVentasComponent implements OnInit {
  private readonly _ventas = signal<Venta[]>([]);
  readonly ventasFiltradas = signal<Venta[]>([]);
  readonly columnas = ['numero', 'fecha', 'cliente', 'items', 'subtotal', 'total', 'tipoPago', 'estado', 'acciones'];
  readonly ventaSeleccionada = signal<VentaApi | null>(null);
  readonly mostrarDetalle = signal(false);
  readonly cargandoDetalle = signal(false);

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
          numero: v.numero ?? v.numero_venta ?? '',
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

  verDetalle(ventaId: string): void {
    this.cargandoDetalle.set(true);
    this.ventasService.obtenerPorId(ventaId)
      .pipe(
        catchError(() => {
          this.snackBar.open('Error al cargar el detalle de la venta', 'Cerrar', {
            duration: 4000,
            panelClass: ['snack-error'],
          });
          this.cargandoDetalle.set(false);
          return EMPTY;
        }),
      )
      .subscribe((venta) => {
        this.ventaSeleccionada.set(venta);
        this.mostrarDetalle.set(true);
        this.cargandoDetalle.set(false);
      });
  }

  cerrarDetalle(): void {
    this.mostrarDetalle.set(false);
    this.ventaSeleccionada.set(null);
  }

  exportarCSV(): void {
    const datos = this._ventas();
    if (datos.length === 0) {
      this.snackBar.open('No hay datos para exportar', 'Cerrar', { duration: 4000 });
      return;
    }

    const BOM = '\uFEFF';
    const cabecera = ['N° Venta', 'Fecha', 'Cliente', 'Ítems', 'Subtotal', 'Total', 'Tipo Pago', 'Estado'];
    const filas = datos.map((v) => [
      v.numero,
      v.fecha.replace(/\s/g, ' '),
      v.cliente,
      v.items,
      'S/ ' + Number(v.subtotal).toFixed(2),
      'S/ ' + Number(v.total).toFixed(2),
      v.tipoPago,
      v.estado,
    ]);

    const csv = BOM + [cabecera, ...filas]
      .map((fila) =>
        fila
          .map((valor) => `"${String(valor).replace(/"/g, '""')}"`)
          .join(','),
      )
      .join('\r\n');

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const enlace = document.createElement('a');
    enlace.href = URL.createObjectURL(blob);
    enlace.download = `historial-ventas-${new Date().toISOString().split('T')[0]}.csv`;
    enlace.click();
    this.snackBar.open('Historial exportado correctamente', 'Cerrar', { duration: 4000 });
  }

  imprimirVenta(ventaId: string): void {
    this.cargandoDetalle.set(true);
    this.ventasService.obtenerPorId(ventaId)
      .pipe(
        catchError(() => {
          this.snackBar.open('Error al cargar la venta para imprimir', 'Cerrar', {
            duration: 4000,
            panelClass: ['snack-error'],
          });
          this.cargandoDetalle.set(false);
          return EMPTY;
        }),
      )
      .subscribe((venta) => {
        this.cargandoDetalle.set(false);
        
        const contenidoImpresion = this.generarContenidoImpresion(venta);
        const ventana = window.open('', '', 'width=900,height=600');
        if (ventana) {
          ventana.document.write(contenidoImpresion);
          ventana.document.close();
          ventana.print();
        }
      });
  }

  private generarContenidoImpresion(venta: VentaApi): string {
    const fecha = venta.creado_en 
      ? new Date(venta.creado_en).toLocaleDateString('es-PE')
      : '';
    
    const detalles = venta.detalles_venta?.map((d) => `
      <tr>
        <td>${d.productos?.codigo ?? '-'}</td>
        <td>${d.productos?.nombre ?? '-'}</td>
        <td align="center">${d.cantidad}</td>
        <td align="right">S/ ${Number(d.precio_unitario).toFixed(2)}</td>
        <td align="right">S/ ${(d.cantidad * Number(d.precio_unitario)).toFixed(2)}</td>
      </tr>
    `).join('') ?? '';

    return `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Comprobante ${venta.numero ?? venta.numero_venta}</title>
        <style>
          body { font-family: Arial, sans-serif; margin: 20px; }
          .encabezado { text-align: center; margin-bottom: 30px; }
          .encabezado h1 { margin: 5px 0; }
          .datos-venta { margin-bottom: 20px; }
          .datos-venta p { margin: 5px 0; }
          table { width: 100%; border-collapse: collapse; margin: 20px 0; }
          th { background-color: #f0f0f0; padding: 10px; text-align: left; border-bottom: 2px solid #333; }
          td { padding: 8px; border-bottom: 1px solid #ddd; }
          .totales { text-align: right; margin-top: 20px; }
          .totales p { margin: 5px 0; font-weight: bold; }
          .pie { text-align: center; margin-top: 40px; color: #666; font-size: 12px; }
        </style>
      </head>
      <body>
        <div class="encabezado">
          <h1>COMPROBANTE DE VENTA</h1>
          <p>SisVentas</p>
        </div>

        <div class="datos-venta">
          <p><strong>N° Venta:</strong> ${venta.numero ?? venta.numero_venta ?? '-'}</p>
          <p><strong>Fecha:</strong> ${fecha}</p>
          <p><strong>Cliente:</strong> ${venta.usuarios?.nombre ?? 'Consumidor Final'}</p>
          <p><strong>Tipo Pago:</strong> ${venta.tipo_pago}</p>
          <p><strong>Estado:</strong> ${venta.estado}</p>
        </div>

        <table>
          <thead>
            <tr>
              <th>Código</th>
              <th>Producto</th>
              <th>Cantidad</th>
              <th>Precio Unit.</th>
              <th>Subtotal</th>
            </tr>
          </thead>
          <tbody>
            ${detalles}
          </tbody>
        </table>

        <div class="totales">
          <p>Subtotal: S/ ${Number(venta.subtotal).toFixed(2)}</p>
          <p>IGV (18%): S/ ${Number(venta.subtotal * 0.18).toFixed(2)}</p>
          <p>Descuento: - S/ ${Number(venta.descuento).toFixed(2)}</p>
          <p>Total: S/ ${Number(venta.total).toFixed(2)}</p>
        </div>

        <div class="pie">
          <p>Documento generado por SisVentas - ${new Date().toLocaleString('es-PE')}</p>
        </div>
      </body>
      </html>
    `;
  }
}
