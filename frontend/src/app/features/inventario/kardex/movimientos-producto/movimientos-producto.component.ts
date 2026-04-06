import { Component, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';

/** Movimientos de un producto específico en el Kardex */
@Component({
  selector: 'app-movimientos-producto',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="pagina-encabezado">
      <div class="pagina-encabezado__info">
        <h1>Movimientos del Producto</h1>
        <p>Historial de entradas y salidas de <strong>{{ nombreProducto() }}</strong></p>
      </div>
      <div class="pagina-encabezado__acciones">
        <a routerLink="/dashboard/inventario/kardex" class="btn btn--fantasma">
          <span class="material-icons-round">arrow_back</span> Volver al Kardex
        </a>
      </div>
    </div>

    <!-- Resumen del producto -->
    <div class="producto-resumen">
      <div class="tarjeta producto-resumen__stock">
        <div class="material-icons-round resumen-icono">inventory_2</div>
        <div>
          <div class="resumen-valor">{{ stockActual() }}</div>
          <div class="resumen-etiqueta">Stock actual</div>
        </div>
      </div>
      <div class="tarjeta producto-resumen__stock">
        <div class="material-icons-round resumen-icono" style="color: var(--color-exito)">arrow_downward</div>
        <div>
          <div class="resumen-valor">{{ totalEntradas() }}</div>
          <div class="resumen-etiqueta">Total entradas</div>
        </div>
      </div>
      <div class="tarjeta producto-resumen__stock">
        <div class="material-icons-round resumen-icono" style="color: var(--color-peligro)">arrow_upward</div>
        <div>
          <div class="resumen-valor">{{ totalSalidas() }}</div>
          <div class="resumen-etiqueta">Total salidas</div>
        </div>
      </div>
    </div>

    <div class="tarjeta" style="padding: 0;">
      <div class="tabla-contenedor">
        <table class="tabla">
          <thead>
            <tr>
              <th>Fecha</th>
              <th>Tipo</th>
              <th>Cantidad</th>
              <th>Stock Anterior</th>
              <th>Stock Posterior</th>
              <th>P. Unitario</th>
              <th>Total</th>
              <th>Origen</th>
            </tr>
          </thead>
          <tbody>
            @for (mov of movimientos(); track mov.id) {
              <tr>
                <td class="text-sm text-muted">{{ mov.fecha }}</td>
                <td>
                  <span class="badge" [class]="'badge--' + (mov.tipo === 'entrada' ? 'exito' : mov.tipo === 'salida' ? 'peligro' : 'advertencia')">
                    {{ mov.tipo | titlecase }}
                  </span>
                </td>
                <td class="fw-600" [style.color]="mov.tipo === 'entrada' ? 'var(--color-exito)' : 'var(--color-peligro)'">
                  {{ mov.tipo === 'entrada' ? '+' : '-' }}{{ mov.cantidad }}
                </td>
                <td class="text-muted">{{ mov.stockAnterior }}</td>
                <td class="fw-600">{{ mov.stockPosterior }}</td>
                <td class="text-muted">S/ {{ mov.precioUnitario | number:'1.2-2' }}</td>
                <td>S/ {{ mov.total | number:'1.2-2' }}</td>
                <td class="text-sm text-muted">{{ mov.origen }}</td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    </div>
  `,
  styles: [`
    .producto-resumen {
      display: grid; grid-template-columns: repeat(3, 1fr);
      gap: 1rem; margin-bottom: 1.25rem;
    }
    .producto-resumen__stock {
      display: flex; align-items: center; gap: 1rem;
    }
    .resumen-icono { font-size: 28px; color: var(--color-primario); }
    .resumen-valor { font-size: 1.75rem; font-weight: 700; color: var(--texto-primario); }
    .resumen-etiqueta { font-size: var(--fuente-tamano-xs); color: var(--texto-secundario); }
  `],
})
export class MovimientosProductoComponent implements OnInit {
  readonly productoId = signal('');
  readonly nombreProducto = signal('Laptop HP 15"');
  readonly stockActual = signal(15);
  readonly totalEntradas = signal(0);
  readonly totalSalidas = signal(0);
  readonly movimientos = signal<any[]>([]);

  constructor(private route: ActivatedRoute) {}

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id') || '';
    this.productoId.set(id);

    const datos = [
      { id: '1', fecha: '06/04/2026 10:30', tipo: 'entrada', cantidad: 5, stockAnterior: 10, stockPosterior: 15, precioUnitario: 650, total: 3250, origen: 'Compra #001' },
      { id: '2', fecha: '03/04/2026 14:00', tipo: 'salida', cantidad: 2, stockAnterior: 12, stockPosterior: 10, precioUnitario: 1200, total: 2400, origen: 'Venta #042' },
      { id: '3', fecha: '28/03/2026 09:15', tipo: 'entrada', cantidad: 8, stockAnterior: 4, stockPosterior: 12, precioUnitario: 640, total: 5120, origen: 'Compra #018' },
    ];
    this.movimientos.set(datos);
    this.totalEntradas.set(datos.filter((m) => m.tipo === 'entrada').reduce((acc, m) => acc + m.cantidad, 0));
    this.totalSalidas.set(datos.filter((m) => m.tipo === 'salida').reduce((acc, m) => acc + m.cantidad, 0));
  }
}
