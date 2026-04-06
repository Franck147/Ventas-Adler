import { Component, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

interface MovimientoKardex {
  id: string;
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
  imports: [CommonModule, RouterLink],
  template: `
    <div class="pagina-encabezado">
      <div class="pagina-encabezado__info">
        <h1>Kardex - Historial</h1>
        <p>Registro de todos los movimientos de inventario</p>
      </div>
      <div class="pagina-encabezado__acciones">
        <button class="btn btn--fantasma">
          <span class="material-icons-round">file_download</span> Exportar
        </button>
      </div>
    </div>

    <!-- Resumen rápido -->
    <div class="kardex-resumen">
      <div class="kardex-stat kardex-stat--entrada">
        <span class="material-icons-round">arrow_downward</span>
        <div>
          <div class="kardex-stat__valor">{{ totalEntradas() }}</div>
          <div class="kardex-stat__etiqueta">Entradas del mes</div>
        </div>
      </div>
      <div class="kardex-stat kardex-stat--salida">
        <span class="material-icons-round">arrow_upward</span>
        <div>
          <div class="kardex-stat__valor">{{ totalSalidas() }}</div>
          <div class="kardex-stat__etiqueta">Salidas del mes</div>
        </div>
      </div>
      <div class="kardex-stat">
        <span class="material-icons-round">tune</span>
        <div>
          <div class="kardex-stat__valor">{{ totalAjustes() }}</div>
          <div class="kardex-stat__etiqueta">Ajustes del mes</div>
        </div>
      </div>
    </div>

    <!-- Filtros -->
    <div class="tarjeta" style="margin-bottom: 1.25rem; padding: 1rem 1.25rem;">
      <div class="d-flex gap-1 items-center" style="flex-wrap: wrap;">
        <div class="buscador">
          <span class="material-icons-round">search</span>
          <input type="text" placeholder="Buscar producto..." />
        </div>
        <select class="filtro-select">
          <option value="">Todos los tipos</option>
          <option value="entrada">Entradas</option>
          <option value="salida">Salidas</option>
          <option value="ajuste">Ajustes</option>
        </select>
        <input type="date" class="filtro-select" />
        <input type="date" class="filtro-select" />
      </div>
    </div>

    <!-- Tabla -->
    <div class="tarjeta" style="padding: 0;">
      <div class="tabla-contenedor">
        <table class="tabla">
          <thead>
            <tr>
              <th>Fecha</th>
              <th>Producto</th>
              <th>Tipo</th>
              <th>Cantidad</th>
              <th>P. Unitario</th>
              <th>Total</th>
              <th>Referencia</th>
            </tr>
          </thead>
          <tbody>
            @for (mov of movimientos(); track mov.id) {
              <tr>
                <td class="text-muted text-sm">{{ mov.fecha }}</td>
                <td>
                  <a [routerLink]="['/dashboard/inventario/kardex/producto', mov.id]"
                     class="link-producto">{{ mov.producto }}</a>
                </td>
                <td>
                  <span [class]="'badge badge-tipo badge-tipo--' + mov.tipo">
                    <span class="material-icons-round">
                      {{ mov.tipo === 'entrada' ? 'arrow_downward' : mov.tipo === 'salida' ? 'arrow_upward' : 'tune' }}
                    </span>
                    {{ mov.tipo | titlecase }}
                  </span>
                </td>
                <td>
                  <span [class]="mov.tipo === 'entrada' ? 'cant-entrada' : 'cant-salida'">
                    {{ mov.tipo === 'entrada' ? '+' : '-' }}{{ mov.cantidad }}
                  </span>
                </td>
                <td class="text-muted">S/ {{ mov.precioUnitario | number:'1.2-2' }}</td>
                <td class="fw-600">S/ {{ mov.total | number:'1.2-2' }}</td>
                <td class="text-sm text-muted">{{ mov.tipoReferencia }} #{{ mov.referencia }}</td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    </div>
  `,
  styles: [`
    .kardex-resumen {
      display: grid; grid-template-columns: repeat(3, 1fr);
      gap: 1rem; margin-bottom: 1.25rem;
    }
    .kardex-stat {
      background: var(--fondo-tarjeta);
      border: 1px solid var(--borde-color);
      border-radius: var(--borde-radio-lg);
      padding: 1rem 1.25rem;
      display: flex; align-items: center; gap: 1rem;
      box-shadow: var(--sombra-sm);
      .material-icons-round { font-size: 28px; color: var(--texto-terciario); }
      &--entrada .material-icons-round { color: var(--color-exito); }
      &--salida .material-icons-round { color: var(--color-peligro); }
      &__valor { font-size: 1.5rem; font-weight: 700; color: var(--texto-primario); }
      &__etiqueta { font-size: var(--fuente-tamano-xs); color: var(--texto-secundario); }
    }
    .filtro-select {
      padding: 0.5rem 0.75rem; border: 1px solid var(--borde-color);
      border-radius: var(--borde-radio); font-size: var(--fuente-tamano-sm);
      color: var(--texto-primario); background: var(--fondo-input); outline: none;
      font-family: var(--fuente-base);
    }
    .badge-tipo {
      display: inline-flex; align-items: center; gap: 0.25rem;
      .material-icons-round { font-size: 13px; }
      &--entrada { background: var(--color-exito-bg); color: #166534; }
      &--salida { background: var(--color-peligro-bg); color: #991b1b; }
      &--ajuste { background: var(--color-advertencia-bg); color: #92400e; }
    }
    .cant-entrada { color: var(--color-exito); font-weight: 600; }
    .cant-salida { color: var(--color-peligro); font-weight: 600; }
    .link-producto { color: var(--color-primario); text-decoration: none; font-weight: 500;
      &:hover { text-decoration: underline; } }
  `],
})
export class HistorialKardexComponent implements OnInit {
  readonly movimientos = signal<MovimientoKardex[]>([]);
  readonly totalEntradas = signal(0);
  readonly totalSalidas = signal(0);
  readonly totalAjustes = signal(0);

  ngOnInit(): void {
    const datos: MovimientoKardex[] = [
      { id: '1', fecha: '06/04/2026 10:30', producto: 'Laptop HP 15"', tipo: 'entrada', cantidad: 5, precioUnitario: 650, total: 3250, referencia: '001', tipoReferencia: 'Compra' },
      { id: '2', fecha: '06/04/2026 11:15', producto: 'Mouse Inalámbrico', tipo: 'salida', cantidad: 2, precioUnitario: 25, total: 50, referencia: '045', tipoReferencia: 'Venta' },
      { id: '3', fecha: '05/04/2026 09:00', producto: 'Teclado Mecánico', tipo: 'entrada', cantidad: 10, precioUnitario: 85, total: 850, referencia: '002', tipoReferencia: 'Compra' },
      { id: '4', fecha: '05/04/2026 14:20', producto: 'Monitor 27"', tipo: 'salida', cantidad: 1, precioUnitario: 280, total: 280, referencia: '046', tipoReferencia: 'Venta' },
      { id: '5', fecha: '04/04/2026 16:45', producto: 'SSD 1TB', tipo: 'ajuste', cantidad: 3, precioUnitario: 90, total: 270, referencia: 'AJ-001', tipoReferencia: 'Ajuste' },
    ];
    this.movimientos.set(datos);
    this.totalEntradas.set(datos.filter((m) => m.tipo === 'entrada').length);
    this.totalSalidas.set(datos.filter((m) => m.tipo === 'salida').length);
    this.totalAjustes.set(datos.filter((m) => m.tipo === 'ajuste').length);
  }
}
