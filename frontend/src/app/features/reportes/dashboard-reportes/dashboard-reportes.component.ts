import { Component, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

interface KpiResumen {
  titulo: string;
  valor: string;
  cambio: number;
  icono: string;
  color: string;
  fondo: string;
}

interface VentaMes {
  mes: string;
  ventas: number;
  compras: number;
}

interface ProductoTop {
  nombre: string;
  unidades: number;
  total: number;
  porcentaje: number;
}

/**
 * Dashboard general de reportes y métricas.
 * Muestra KPIs, gráficos de tendencia, productos top y alertas de stock.
 */
@Component({
  selector: 'app-dashboard-reportes',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="pagina-encabezado">
      <div class="pagina-encabezado__info">
        <h1>Dashboard General</h1>
        <p>Resumen de métricas y desempeño del negocio</p>
      </div>
      <div class="pagina-encabezado__acciones">
        <select class="filtro-select">
          <option>Este mes</option>
          <option>Último trimestre</option>
          <option>Este año</option>
          <option>Personalizado</option>
        </select>
        <button class="btn btn--fantasma">
          <span class="material-icons-round">file_download</span> Exportar
        </button>
      </div>
    </div>

    <!-- KPIs principales -->
    <div class="kpis-grid">
      @for (kpi of kpis(); track kpi.titulo) {
        <div class="kpi-card" [style.border-color]="kpi.color + '30'">
          <div class="kpi-card__icono" [style.background]="kpi.fondo" [style.color]="kpi.color">
            <span class="material-icons-round">{{ kpi.icono }}</span>
          </div>
          <div class="kpi-card__info">
            <div class="kpi-card__titulo">{{ kpi.titulo }}</div>
            <div class="kpi-card__valor">{{ kpi.valor }}</div>
            <div class="kpi-card__cambio" [class.kpi-card__cambio--positivo]="kpi.cambio >= 0" [class.kpi-card__cambio--negativo]="kpi.cambio < 0">
              <span class="material-icons-round">
                {{ kpi.cambio >= 0 ? 'trending_up' : 'trending_down' }}
              </span>
              {{ kpi.cambio >= 0 ? '+' : '' }}{{ kpi.cambio }}% vs mes anterior
            </div>
          </div>
        </div>
      }
    </div>

    <!-- Fila de contenido -->
    <div class="reportes-fila">

      <!-- Gráfico de ventas vs compras (simulado con CSS) -->
      <div class="tarjeta grafico-card">
        <div class="tarjeta__encabezado">
          <h3 class="tarjeta__titulo">Ventas vs Compras (Últimos 6 meses)</h3>
          <div class="d-flex gap-1 items-center">
            <span class="leyenda-dot" style="background: var(--color-primario)"></span>
            <span class="text-sm text-muted">Ventas</span>
            <span class="leyenda-dot" style="background: var(--color-info)"></span>
            <span class="text-sm text-muted">Compras</span>
          </div>
        </div>

        <div class="grafico-barras">
          @for (mes of ventasMeses(); track mes.mes) {
            <div class="grafico-grupo">
              <div class="grafico-barras-par">
                <div
                  class="barra barra--ventas"
                  [style.height.%]="(mes.ventas / maxValor()) * 100"
                  [title]="'Ventas: S/ ' + mes.ventas.toLocaleString()"
                ></div>
                <div
                  class="barra barra--compras"
                  [style.height.%]="(mes.compras / maxValor()) * 100"
                  [title]="'Compras: S/ ' + mes.compras.toLocaleString()"
                ></div>
              </div>
              <div class="grafico-etiqueta">{{ mes.mes }}</div>
            </div>
          }
        </div>
      </div>

      <!-- Productos más vendidos -->
      <div class="tarjeta">
        <div class="tarjeta__encabezado">
          <h3 class="tarjeta__titulo">Productos Top</h3>
          <a routerLink="/dashboard/inventario/productos" class="btn btn--fantasma btn--sm">
            Ver todos
          </a>
        </div>

        <div class="productos-top">
          @for (prod of productosTop(); track prod.nombre; let i = $index) {
            <div class="prod-top-item">
              <div class="prod-top-rank">{{ i + 1 }}</div>
              <div class="prod-top-info">
                <div class="prod-top-nombre">{{ prod.nombre }}</div>
                <div class="prod-top-barra-wrap">
                  <div class="prod-top-barra" [style.width.%]="prod.porcentaje"></div>
                </div>
              </div>
              <div class="prod-top-stats">
                <div class="fw-600" style="font-size: var(--fuente-tamano-sm)">{{ prod.unidades }} uds</div>
                <div class="text-muted" style="font-size: var(--fuente-tamano-xs)">S/ {{ prod.total | number:'1.0-0' }}</div>
              </div>
            </div>
          }
        </div>
      </div>
    </div>

    <!-- Segunda fila -->
    <div class="reportes-fila reportes-fila--3col">

      <!-- Ventas por tipo de pago -->
      <div class="tarjeta">
        <div class="tarjeta__encabezado">
          <h3 class="tarjeta__titulo">Tipo de Pago</h3>
        </div>
        <div class="donut-contenedor">
          <div class="donut">
            <div class="donut__centro">
              <div class="donut__total">S/ 28.4k</div>
              <div class="donut__sub">Total</div>
            </div>
          </div>
        </div>
        <div class="pago-leyenda">
          <div class="pago-item">
            <span class="leyenda-dot" style="background: var(--color-primario)"></span>
            <span class="text-sm">Efectivo</span>
            <span class="fw-600 text-sm" style="margin-left: auto">62%</span>
          </div>
          <div class="pago-item">
            <span class="leyenda-dot" style="background: var(--color-info)"></span>
            <span class="text-sm">Tarjeta</span>
            <span class="fw-600 text-sm" style="margin-left: auto">28%</span>
          </div>
          <div class="pago-item">
            <span class="leyenda-dot" style="background: var(--color-advertencia)"></span>
            <span class="text-sm">Transferencia</span>
            <span class="fw-600 text-sm" style="margin-left: auto">10%</span>
          </div>
        </div>
      </div>

      <!-- Alertas de stock -->
      <div class="tarjeta">
        <div class="tarjeta__encabezado">
          <h3 class="tarjeta__titulo">
            <span class="material-icons-round" style="color: var(--color-advertencia); font-size: 20px">warning</span>
            Alertas de Stock
          </h3>
          <span class="badge badge--advertencia">{{ stockAlertas().length }}</span>
        </div>
        <div class="alertas-lista">
          @for (alerta of stockAlertas(); track alerta.nombre) {
            <div class="alerta-item">
              <div class="alerta-item__info">
                <div class="fw-600 text-sm">{{ alerta.nombre }}</div>
                <div class="text-muted" style="font-size: 0.75rem">Stock: {{ alerta.stock }} | Mínimo: {{ alerta.minimo }}</div>
              </div>
              <a [routerLink]="['/dashboard/inventario/productos']" class="btn btn--fantasma btn--sm">
                <span class="material-icons-round">add_shopping_cart</span>
              </a>
            </div>
          }
        </div>
      </div>

      <!-- Actividad reciente -->
      <div class="tarjeta">
        <div class="tarjeta__encabezado">
          <h3 class="tarjeta__titulo">Actividad Reciente</h3>
        </div>
        <div class="actividad-lista">
          @for (act of actividadReciente(); track act.id) {
            <div class="actividad-item">
              <div class="actividad-icono" [style.background]="act.fondo" [style.color]="act.color">
                <span class="material-icons-round">{{ act.icono }}</span>
              </div>
              <div class="actividad-info">
                <div class="text-sm fw-600">{{ act.titulo }}</div>
                <div class="text-muted" style="font-size: 0.75rem">{{ act.tiempo }}</div>
              </div>
              <div class="actividad-valor fw-600 text-sm" [style.color]="act.color">
                {{ act.valor }}
              </div>
            </div>
          }
        </div>
      </div>

    </div>
  `,
  styles: [`
    .filtro-select {
      padding: 0.5rem 0.875rem; border: 1px solid var(--borde-color);
      border-radius: var(--borde-radio); font-size: var(--fuente-tamano-sm);
      background: var(--fondo-tarjeta); outline: none; cursor: pointer; font-family: var(--fuente-base);
    }

    /* ── KPIs ── */
    .kpis-grid {
      display: grid; grid-template-columns: repeat(4, 1fr);
      gap: 1rem; margin-bottom: 1.5rem;
    }
    .kpi-card {
      background: var(--fondo-tarjeta); border: 1.5px solid;
      border-radius: var(--borde-radio-lg); padding: 1.25rem;
      display: flex; align-items: flex-start; gap: 1rem;
      box-shadow: var(--sombra-sm); transition: box-shadow var(--transicion);
      &:hover { box-shadow: var(--sombra-md); }
      &__icono {
        width: 48px; height: 48px; border-radius: var(--borde-radio);
        display: flex; align-items: center; justify-content: center; flex-shrink: 0;
        .material-icons-round { font-size: 24px; }
      }
      &__titulo { font-size: var(--fuente-tamano-xs); color: var(--texto-secundario); text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: 0.25rem; }
      &__valor { font-size: 1.625rem; font-weight: 700; color: var(--texto-primario); line-height: 1.2; margin-bottom: 0.375rem; }
      &__cambio {
        display: flex; align-items: center; gap: 0.25rem;
        font-size: 0.75rem; font-weight: 500;
        .material-icons-round { font-size: 14px; }
        &--positivo { color: var(--color-exito); }
        &--negativo { color: var(--color-peligro); }
      }
    }

    /* ── Layout de filas ── */
    .reportes-fila {
      display: grid; grid-template-columns: 1.5fr 1fr;
      gap: 1.25rem; margin-bottom: 1.25rem;
      &--3col { grid-template-columns: repeat(3, 1fr); }
    }

    /* ── Gráfico de barras ── */
    .grafico-card { .tarjeta__encabezado { flex-wrap: wrap; gap: 0.5rem; } }
    .grafico-barras {
      display: flex; align-items: flex-end; justify-content: space-around;
      height: 200px; gap: 0.5rem; padding: 0.5rem 0;
      border-bottom: 2px solid var(--borde-color);
    }
    .grafico-grupo { display: flex; flex-direction: column; align-items: center; gap: 0.5rem; flex: 1; height: 100%; }
    .grafico-barras-par { display: flex; gap: 4px; align-items: flex-end; flex: 1; width: 100%; justify-content: center; }
    .barra {
      width: 18px; border-radius: 4px 4px 0 0;
      transition: height 0.5s ease; min-height: 4px;
      &--ventas { background: var(--color-primario); }
      &--compras { background: var(--color-info); }
      &:hover { opacity: 0.8; cursor: pointer; }
    }
    .grafico-etiqueta { font-size: 0.7rem; color: var(--texto-terciario); text-align: center; }
    .leyenda-dot { width: 10px; height: 10px; border-radius: 50%; display: inline-block; }

    /* ── Productos top ── */
    .productos-top { display: flex; flex-direction: column; gap: 0.875rem; }
    .prod-top-item { display: flex; align-items: center; gap: 0.875rem; }
    .prod-top-rank {
      width: 24px; height: 24px; border-radius: 50%;
      background: var(--color-primario-bg); color: var(--color-primario);
      font-size: 0.75rem; font-weight: 700;
      display: flex; align-items: center; justify-content: center; flex-shrink: 0;
    }
    .prod-top-info { flex: 1; min-width: 0; }
    .prod-top-nombre { font-size: var(--fuente-tamano-sm); font-weight: 500; margin-bottom: 0.25rem; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .prod-top-barra-wrap { height: 6px; background: var(--fondo-app); border-radius: 3px; }
    .prod-top-barra { height: 100%; background: linear-gradient(90deg, var(--color-primario), #818cf8); border-radius: 3px; transition: width 0.6s ease; }
    .prod-top-stats { text-align: right; flex-shrink: 0; }

    /* ── Tipo de pago (donut simulado) ── */
    .donut-contenedor { display: flex; justify-content: center; padding: 1rem 0; }
    .donut {
      width: 120px; height: 120px; border-radius: 50%;
      background: conic-gradient(var(--color-primario) 0% 62%, var(--color-info) 62% 90%, var(--color-advertencia) 90% 100%);
      display: flex; align-items: center; justify-content: center;
      position: relative;
      &::before {
        content: ''; position: absolute;
        width: 80px; height: 80px; background: var(--fondo-tarjeta); border-radius: 50%;
      }
      &__centro { position: relative; text-align: center; z-index: 1; }
      &__total { font-size: 0.875rem; font-weight: 700; }
      &__sub { font-size: 0.65rem; color: var(--texto-terciario); }
    }
    .pago-leyenda { display: flex; flex-direction: column; gap: 0.5rem; }
    .pago-item { display: flex; align-items: center; gap: 0.5rem; }

    /* ── Alertas de stock ── */
    .alertas-lista { display: flex; flex-direction: column; gap: 0.625rem; }
    .alerta-item {
      display: flex; align-items: center; gap: 0.75rem;
      padding: 0.625rem 0.75rem;
      background: var(--color-advertencia-bg); border-radius: var(--borde-radio);
      border-left: 3px solid var(--color-advertencia);
      &__info { flex: 1; min-width: 0; }
    }

    /* ── Actividad reciente ── */
    .actividad-lista { display: flex; flex-direction: column; gap: 0.75rem; }
    .actividad-item { display: flex; align-items: center; gap: 0.75rem; }
    .actividad-icono {
      width: 36px; height: 36px; border-radius: var(--borde-radio);
      display: flex; align-items: center; justify-content: center; flex-shrink: 0;
      .material-icons-round { font-size: 18px; }
    }
    .actividad-info { flex: 1; min-width: 0; }
    .actividad-valor { white-space: nowrap; }
  `],
})
export class DashboardReportesComponent implements OnInit {
  readonly kpis = signal<KpiResumen[]>([]);
  readonly ventasMeses = signal<VentaMes[]>([]);
  readonly productosTop = signal<ProductoTop[]>([]);
  readonly stockAlertas = signal<any[]>([]);
  readonly actividadReciente = signal<any[]>([]);
  readonly maxValor = signal(15000);

  ngOnInit(): void {
    this.kpis.set([
      { titulo: 'Ventas del Mes', valor: 'S/ 28,450', cambio: 12.5, icono: 'point_of_sale', color: '#6366f1', fondo: '#ede9fe' },
      { titulo: 'Compras del Mes', valor: 'S/ 15,200', cambio: -3.2, icono: 'shopping_cart', color: '#3b82f6', fondo: '#dbeafe' },
      { titulo: 'Ganancia Neta', valor: 'S/ 13,250', cambio: 8.7, icono: 'trending_up', color: '#22c55e', fondo: '#dcfce7' },
      { titulo: 'Productos Activos', valor: '248', cambio: 2.1, icono: 'inventory_2', color: '#f59e0b', fondo: '#fef3c7' },
    ]);

    this.ventasMeses.set([
      { mes: 'Nov', ventas: 9800, compras: 6200 },
      { mes: 'Dic', ventas: 14500, compras: 8900 },
      { mes: 'Ene', ventas: 11200, compras: 7100 },
      { mes: 'Feb', ventas: 13400, compras: 8300 },
      { mes: 'Mar', ventas: 12800, compras: 7600 },
      { mes: 'Abr', ventas: 28450, compras: 15200 },
    ]);

    this.productosTop.set([
      { nombre: 'Laptop HP 15"', unidades: 45, total: 54000, porcentaje: 100 },
      { nombre: 'Monitor 27"', unidades: 32, total: 15968, porcentaje: 71 },
      { nombre: 'Teclado Mecánico', unidades: 28, total: 4200, porcentaje: 62 },
      { nombre: 'SSD 1TB', unidades: 25, total: 4000, porcentaje: 56 },
      { nombre: 'Audífonos BT', unidades: 20, total: 1798, porcentaje: 44 },
    ]);

    this.stockAlertas.set([
      { nombre: 'Mouse Inalámbrico', stock: 3, minimo: 5 },
      { nombre: 'Monitor 27"', stock: 2, minimo: 5 },
      { nombre: 'Webcam HD', stock: 5, minimo: 5 },
    ]);

    this.actividadReciente.set([
      { id: 1, titulo: 'Venta registrada #V-045', tiempo: 'Hace 15 min', valor: '+S/ 1,800', icono: 'sell', color: '#22c55e', fondo: '#dcfce7' },
      { id: 2, titulo: 'Compra ingresada #C-003', tiempo: 'Hace 1 hora', valor: '-S/ 8,500', icono: 'shopping_cart', color: '#3b82f6', fondo: '#dbeafe' },
      { id: 3, titulo: 'Nuevo usuario registrado', tiempo: 'Hace 2 horas', valor: '', icono: 'person_add', color: '#6366f1', fondo: '#ede9fe' },
      { id: 4, titulo: 'Stock bajo: Mouse Inalám.', tiempo: 'Hace 3 horas', valor: '3 uds.', icono: 'warning', color: '#f59e0b', fondo: '#fef3c7' },
    ]);
  }
}
