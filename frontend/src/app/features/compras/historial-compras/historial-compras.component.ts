import { Component, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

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
  imports: [CommonModule, RouterLink],
  template: `
    <div class="pagina-encabezado">
      <div class="pagina-encabezado__info">
        <h1>Historial de Compras</h1>
        <p>Registro de todas las órdenes de compra e ingresos de stock</p>
      </div>
      <div class="pagina-encabezado__acciones">
        <a routerLink="/dashboard/compras/nueva-compra" class="btn btn--primario">
          <span class="material-icons-round">add_shopping_cart</span> Nueva Compra
        </a>
      </div>
    </div>

    <!-- KPIs -->
    <div class="kpi-fila">
      <div class="kpi-card">
        <div class="kpi-card__valor">{{ compras().length }}</div>
        <div class="kpi-card__etiqueta">Compras del mes</div>
        <div class="kpi-card__icono"><span class="material-icons-round">receipt_long</span></div>
      </div>
      <div class="kpi-card">
        <div class="kpi-card__valor">S/ {{ totalMes() | number:'1.2-2' }}</div>
        <div class="kpi-card__etiqueta">Total invertido</div>
        <div class="kpi-card__icono" style="background: var(--color-info-bg); color: var(--color-info)">
          <span class="material-icons-round">payments</span>
        </div>
      </div>
    </div>

    <div class="tarjeta" style="padding: 0;">
      <div class="tabla-contenedor">
        <table class="tabla">
          <thead>
            <tr>
              <th>N° Compra</th>
              <th>Fecha</th>
              <th>Proveedor</th>
              <th>Ítems</th>
              <th>Total</th>
              <th>Estado</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            @for (compra of compras(); track compra.id) {
              <tr>
                <td><span class="codigo-chip">{{ compra.numero }}</span></td>
                <td class="text-muted text-sm">{{ compra.fecha }}</td>
                <td class="fw-600">{{ compra.proveedor }}</td>
                <td class="text-muted">{{ compra.items }} productos</td>
                <td class="fw-600">S/ {{ compra.total | number:'1.2-2' }}</td>
                <td>
                  <span [class]="'badge ' + (compra.estado === 'completada' ? 'badge--exito' : compra.estado === 'pendiente' ? 'badge--advertencia' : 'badge--peligro')">
                    {{ compra.estado | titlecase }}
                  </span>
                </td>
                <td>
                  <button class="btn btn--fantasma btn--sm" title="Ver detalle">
                    <span class="material-icons-round">visibility</span>
                  </button>
                  <button class="btn btn--fantasma btn--sm" title="Imprimir">
                    <span class="material-icons-round">print</span>
                  </button>
                </td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    </div>
  `,
  styles: [`
    .kpi-fila { display: grid; grid-template-columns: repeat(2, 1fr); gap: 1rem; margin-bottom: 1.25rem; }
    .kpi-card {
      background: var(--fondo-tarjeta); border: 1px solid var(--borde-color);
      border-radius: var(--borde-radio-lg); padding: 1.25rem;
      display: flex; flex-direction: column; gap: 0.25rem;
      position: relative; box-shadow: var(--sombra-sm);
      &__valor { font-size: 1.625rem; font-weight: 700; color: var(--texto-primario); }
      &__etiqueta { font-size: var(--fuente-tamano-xs); color: var(--texto-secundario); }
      &__icono {
        position: absolute; right: 1.25rem; top: 50%; transform: translateY(-50%);
        width: 44px; height: 44px;
        background: var(--color-primario-bg); color: var(--color-primario);
        border-radius: var(--borde-radio); display: flex; align-items: center; justify-content: center;
        .material-icons-round { font-size: 22px; }
      }
    }
    .codigo-chip {
      font-family: monospace; font-size: 0.8rem;
      background: var(--fondo-app); padding: 2px 8px;
      border-radius: 4px; border: 1px solid var(--borde-color); color: var(--texto-secundario);
    }
  `],
})
export class HistorialComprasComponent implements OnInit {
  readonly compras = signal<Compra[]>([]);
  readonly totalMes = signal(0);

  ngOnInit(): void {
    const datos: Compra[] = [
      { id: '1', numero: 'C-2026-001', fecha: '06/04/2026', proveedor: 'TechWorld SAC', items: 5, total: 8500, estado: 'completada' },
      { id: '2', numero: 'C-2026-002', fecha: '04/04/2026', proveedor: 'Distribuidora Lima', items: 3, total: 2340, estado: 'completada' },
      { id: '3', numero: 'C-2026-003', fecha: '02/04/2026', proveedor: 'TechWorld SAC', items: 8, total: 15200, estado: 'pendiente' },
      { id: '4', numero: 'C-2026-004', fecha: '01/04/2026', proveedor: 'Importaciones Sur', items: 2, total: 980, estado: 'anulada' },
    ];
    this.compras.set(datos);
    this.totalMes.set(datos.filter((c) => c.estado === 'completada').reduce((acc, c) => acc + c.total, 0));
  }
}
