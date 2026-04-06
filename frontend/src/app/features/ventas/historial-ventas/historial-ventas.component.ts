import { Component, signal, OnInit, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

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
  imports: [CommonModule, RouterLink],
  template: `
    <div class="pagina-encabezado">
      <div class="pagina-encabezado__info">
        <h1>Historial de Ventas</h1>
        <p>Registro de todos los comprobantes emitidos</p>
      </div>
      <div class="pagina-encabezado__acciones">
        <button class="btn btn--fantasma">
          <span class="material-icons-round">file_download</span> Exportar
        </button>
        <a routerLink="/dashboard/ventas/punto-de-venta" class="btn btn--primario">
          <span class="material-icons-round">point_of_sale</span> Nueva Venta
        </a>
      </div>
    </div>

    <!-- KPIs del día -->
    <div class="ventas-kpis">
      @for (kpi of kpis(); track kpi.titulo) {
        <div class="kpi" [style.border-left-color]="kpi.color">
          <div class="kpi__valor" [style.color]="kpi.color">{{ kpi.valor }}</div>
          <div class="kpi__titulo">{{ kpi.titulo }}</div>
        </div>
      }
    </div>

    <!-- Filtros -->
    <div class="tarjeta" style="padding: 1rem 1.25rem; margin-bottom: 1.25rem;">
      <div class="d-flex gap-1 items-center" style="flex-wrap: wrap;">
        <div class="buscador">
          <span class="material-icons-round">search</span>
          <input type="text" placeholder="Buscar por N°, cliente..." />
        </div>
        <input type="date" class="filtro-select" />
        <input type="date" class="filtro-select" />
        <select class="filtro-select">
          <option>Todos los pagos</option>
          <option>Efectivo</option>
          <option>Tarjeta</option>
          <option>Transferencia</option>
        </select>
      </div>
    </div>

    <div class="tarjeta" style="padding: 0;">
      <div class="tabla-contenedor">
        <table class="tabla">
          <thead>
            <tr>
              <th>N° Venta</th>
              <th>Fecha</th>
              <th>Cliente</th>
              <th>Ítems</th>
              <th>Subtotal</th>
              <th>Total</th>
              <th>Tipo Pago</th>
              <th>Estado</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            @for (venta of ventas(); track venta.id) {
              <tr>
                <td><span class="codigo-chip">{{ venta.numero }}</span></td>
                <td class="text-muted text-sm">{{ venta.fecha }}</td>
                <td>{{ venta.cliente }}</td>
                <td class="text-muted">{{ venta.items }} prod.</td>
                <td class="text-muted">S/ {{ venta.subtotal | number:'1.2-2' }}</td>
                <td class="fw-600" style="color: var(--color-exito)">S/ {{ venta.total | number:'1.2-2' }}</td>
                <td>
                  <span class="badge badge-pago badge-pago--{{ venta.tipoPago }}">
                    <span class="material-icons-round">
                      {{ venta.tipoPago === 'efectivo' ? 'payments' : venta.tipoPago === 'tarjeta' ? 'credit_card' : 'account_balance' }}
                    </span>
                    {{ venta.tipoPago | titlecase }}
                  </span>
                </td>
                <td>
                  <span [class]="'badge ' + (venta.estado === 'completada' ? 'badge--exito' : 'badge--peligro')">
                    {{ venta.estado | titlecase }}
                  </span>
                </td>
                <td>
                  <div class="d-flex gap-1">
                    <button class="btn btn--fantasma btn--sm" title="Ver detalle">
                      <span class="material-icons-round">visibility</span>
                    </button>
                    <button class="btn btn--fantasma btn--sm" title="Imprimir comprobante">
                      <span class="material-icons-round">print</span>
                    </button>
                  </div>
                </td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    </div>
  `,
  styles: [`
    .ventas-kpis {
      display: grid; grid-template-columns: repeat(4, 1fr);
      gap: 1rem; margin-bottom: 1.25rem;
    }
    .kpi {
      background: var(--fondo-tarjeta); border: 1px solid var(--borde-color);
      border-left: 4px solid; border-radius: var(--borde-radio-lg);
      padding: 1.25rem; box-shadow: var(--sombra-sm);
      &__valor { font-size: 1.5rem; font-weight: 700; margin-bottom: 0.25rem; }
      &__titulo { font-size: var(--fuente-tamano-xs); color: var(--texto-secundario); text-transform: uppercase; letter-spacing: 0.05em; }
    }
    .filtro-select {
      padding: 0.5rem 0.75rem; border: 1px solid var(--borde-color);
      border-radius: var(--borde-radio); font-size: var(--fuente-tamano-sm);
      background: var(--fondo-input); outline: none; font-family: var(--fuente-base);
    }
    .codigo-chip {
      font-family: monospace; font-size: 0.8rem; background: var(--fondo-app);
      padding: 2px 8px; border-radius: 4px; border: 1px solid var(--borde-color); color: var(--texto-secundario);
    }
    .badge-pago {
      display: inline-flex; align-items: center; gap: 0.2rem;
      font-size: var(--fuente-tamano-xs); padding: 0.2rem 0.5rem; border-radius: 999px; font-weight: 500;
      .material-icons-round { font-size: 12px; }
      &--efectivo { background: var(--color-exito-bg); color: #166534; }
      &--tarjeta { background: var(--color-info-bg); color: #1e40af; }
      &--transferencia { background: var(--color-advertencia-bg); color: #92400e; }
    }
  `],
})
export class HistorialVentasComponent implements OnInit {
  readonly ventas = signal<Venta[]>([]);

  readonly kpis = computed(() => {
    const hoy = this.ventas().filter((v) => v.estado === 'completada');
    return [
      { titulo: 'Ventas hoy', valor: hoy.length.toString(), color: '#6366f1' },
      { titulo: 'Total recaudado', valor: `S/ ${hoy.reduce((a, v) => a + v.total, 0).toFixed(2)}`, color: '#22c55e' },
      { titulo: 'Ticket promedio', valor: `S/ ${hoy.length ? (hoy.reduce((a, v) => a + v.total, 0) / hoy.length).toFixed(2) : '0.00'}`, color: '#f59e0b' },
      { titulo: 'Ventas anuladas', valor: this.ventas().filter((v) => v.estado === 'anulada').length.toString(), color: '#ef4444' },
    ];
  });

  ngOnInit(): void {
    this.ventas.set([
      { id: '1', numero: 'V-2026-045', fecha: '06/04/2026 11:30', cliente: 'María García', items: 3, subtotal: 1525.40, total: 1800.00, tipoPago: 'efectivo', estado: 'completada' },
      { id: '2', numero: 'V-2026-044', fecha: '06/04/2026 10:15', cliente: 'Carlos Pérez', items: 1, subtotal: 980.50, total: 1156.00, tipoPago: 'tarjeta', estado: 'completada' },
      { id: '3', numero: 'V-2026-043', fecha: '05/04/2026 16:45', cliente: 'Empresa XYZ SAC', items: 5, subtotal: 3200.00, total: 3776.00, tipoPago: 'transferencia', estado: 'completada' },
      { id: '4', numero: 'V-2026-042', fecha: '05/04/2026 09:30', cliente: 'Juan López', items: 2, subtotal: 450.00, total: 531.00, tipoPago: 'efectivo', estado: 'anulada' },
    ]);
  }
}
