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
import { MatDialogModule, MatDialog } from '@angular/material/dialog';
import { catchError } from 'rxjs/operators';
import { EMPTY } from 'rxjs';
import { ComprasService, Compra as CompraApi } from '../../../core/services/compras.service';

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
    MatDialogModule,
  ],
  templateUrl: './historial-compras.component.html',
  styleUrl: './historial-compras.component.scss',
})
export class HistorialComprasComponent implements OnInit {
  private readonly _compras = signal<Compra[]>([]);
  readonly compras = signal<Compra[]>([]);
  readonly totalMes = signal(0);
  readonly columnas = ['numero', 'fecha', 'proveedor', 'items', 'total', 'estado', 'acciones'];
  readonly compraSeleccionada = signal<CompraApi | null>(null);
  readonly mostrarDetalle = signal(false);
  readonly cargandoDetalle = signal(false);

  // Estado de filtro
  private textoBusqueda = '';

  constructor(
    private comprasService: ComprasService,
    private snackBar: MatSnackBar,
    private dialog: MatDialog,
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

  verDetalle(compraId: string): void {
    this.cargandoDetalle.set(true);
    this.comprasService.obtenerPorId(compraId)
      .pipe(
        catchError(() => {
          this.snackBar.open('Error al cargar el detalle de la compra', 'Cerrar', {
            duration: 4000,
            panelClass: ['snack-error'],
          });
          this.cargandoDetalle.set(false);
          return EMPTY;
        }),
      )
      .subscribe((compra) => {
        this.compraSeleccionada.set(compra);
        this.mostrarDetalle.set(true);
        this.cargandoDetalle.set(false);
      });
  }

  cerrarDetalle(): void {
    this.mostrarDetalle.set(false);
    this.compraSeleccionada.set(null);
  }

  exportarCSV(): void {
    const datos = this._compras();
    if (datos.length === 0) {
      this.snackBar.open('No hay datos para exportar', 'Cerrar', { duration: 4000 });
      return;
    }

    // BOM para UTF-8
    const BOM = '\uFEFF';
    const cabecera = ['N° Compra', 'Fecha', 'Proveedor', 'Ítems', 'Total', 'Estado'];
    const filas = datos.map((c) => [
      c.numero,
      c.fecha.replace(/\s/g, ' '),
      c.proveedor,
      c.items,
      'S/ ' + Number(c.total).toFixed(2),
      c.estado,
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
    enlace.download = `historial-compras-${new Date().toISOString().split('T')[0]}.csv`;
    enlace.click();
    this.snackBar.open('Historial exportado correctamente', 'Cerrar', { duration: 4000 });
  }

  imprimirCompra(compraId: string): void {
    this.cargandoDetalle.set(true);
    this.comprasService.obtenerPorId(compraId)
      .pipe(
        catchError(() => {
          this.snackBar.open('Error al cargar la compra para imprimir', 'Cerrar', {
            duration: 4000,
            panelClass: ['snack-error'],
          });
          this.cargandoDetalle.set(false);
          return EMPTY;
        }),
      )
      .subscribe((compra) => {
        this.cargandoDetalle.set(false);
        
        // Crear contenido para imprimir
        const contenidoImpresion = this.generarContenidoImpresion(compra);
        
        // Abrir ventana de impresión
        const ventana = window.open('', '', 'width=900,height=600');
        if (ventana) {
          ventana.document.write(contenidoImpresion);
          ventana.document.close();
          ventana.print();
        }
      });
  }

  private generarContenidoImpresion(compra: CompraApi): string {
    const fecha = compra.creado_en 
      ? new Date(compra.creado_en).toLocaleDateString('es-PE')
      : '';
    
    const detalles = compra.detalles_compra?.map((d) => `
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
        <title>Orden de Compra ${compra.numero_compra}</title>
        <style>
          body { font-family: Arial, sans-serif; margin: 20px; }
          .encabezado { text-align: center; margin-bottom: 30px; }
          .encabezado h1 { margin: 5px 0; }
          .datos-compra { margin-bottom: 20px; }
          .datos-compra p { margin: 5px 0; }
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
          <h1>ORDEN DE COMPRA</h1>
          <p>SisVentas</p>
        </div>

        <div class="datos-compra">
          <p><strong>N° Compra:</strong> ${compra.numero_compra ?? '-'}</p>
          <p><strong>Fecha:</strong> ${fecha}</p>
          <p><strong>Proveedor:</strong> ${compra.proveedores?.nombre ?? '-'}</p>
          <p><strong>Estado:</strong> ${compra.estado}</p>
          <p><strong>Observación:</strong> ${compra.observacion ?? '-'}</p>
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
          <p>Total: S/ ${Number(compra.total).toFixed(2)}</p>
        </div>

        <div class="pie">
          <p>Documento generado por SisVentas - ${new Date().toLocaleString('es-PE')}</p>
        </div>
      </body>
      </html>
    `;
  }
}
