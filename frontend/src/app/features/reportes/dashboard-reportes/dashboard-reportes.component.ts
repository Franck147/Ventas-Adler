import { Component, signal, computed, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatOptionModule } from '@angular/material/core';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { catchError, EMPTY, forkJoin } from 'rxjs';
import { ReportesService } from '../../../core/services/reportes.service';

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
  imports: [
    CommonModule,
    RouterLink,
    FormsModule,
    MatButtonModule,
    MatIconModule,
    MatFormFieldModule,
    MatSelectModule,
    MatOptionModule,
    MatTooltipModule,
    MatSnackBarModule,
  ],
  templateUrl: './dashboard-reportes.component.html',
  styleUrl: './dashboard-reportes.component.scss',
})
export class DashboardReportesComponent implements OnInit {
  readonly kpis = signal<KpiResumen[]>([]);
  readonly ventasMeses = signal<VentaMes[]>([]);
  readonly productosTop = signal<ProductoTop[]>([]);
  readonly stockAlertas = signal<any[]>([]);
  readonly actividadReciente = signal<any[]>([]);
  readonly cargando = signal(false);
  readonly maxValor = computed(() => {
    const datos = this.ventasMeses();
    const max = Math.max(...datos.map(m => Math.max(m.ventas, m.compras)));
    return max > 0 ? max * 1.15 : 15000;
  });

  periodoSeleccionado = 'mes';

  constructor(
    private snackBar: MatSnackBar,
    private reportesService: ReportesService,
  ) {}

  ngOnInit(): void {
    // Keep ventasMeses and actividadReciente as mock (ventas_por_periodo RPC not ready)
    this.ventasMeses.set([
      { mes: 'Nov', ventas: 9800, compras: 6200 },
      { mes: 'Dic', ventas: 14500, compras: 8900 },
      { mes: 'Ene', ventas: 11200, compras: 7100 },
      { mes: 'Feb', ventas: 13400, compras: 8300 },
      { mes: 'Mar', ventas: 12800, compras: 7600 },
      { mes: 'Abr', ventas: 28450, compras: 15200 },
    ]);

    this.actividadReciente.set([
      { id: 1, titulo: 'Venta registrada #V-045', tiempo: 'Hace 15 min', valor: '+S/ 1,800', icono: 'sell', color: '#22c55e', fondo: '#dcfce7' },
      { id: 2, titulo: 'Compra ingresada #C-003', tiempo: 'Hace 1 hora', valor: '-S/ 8,500', icono: 'shopping_cart', color: '#3b82f6', fondo: '#dbeafe' },
      { id: 3, titulo: 'Nuevo usuario registrado', tiempo: 'Hace 2 horas', valor: '', icono: 'person_add', color: '#6366f1', fondo: '#ede9fe' },
      { id: 4, titulo: 'Stock bajo: Mouse Inalám.', tiempo: 'Hace 3 horas', valor: '3 uds.', icono: 'warning', color: '#f59e0b', fondo: '#fef3c7' },
    ]);

    this.cargando.set(true);
    forkJoin({
      general: this.reportesService.obtenerGeneral(),
      stockBajo: this.reportesService.stockBajo(),
      productosTop: this.reportesService.productosMasVendidos(),
    }).pipe(
      catchError(() => {
        this.snackBar.open('Error al cargar los datos del dashboard', 'Cerrar', { duration: 4000 });
        this.cargando.set(false);
        return EMPTY;
      }),
    ).subscribe(({ general, stockBajo, productosTop }) => {
      this.kpis.set([
        {
          titulo: 'Ventas del Mes',
          valor: `S/ ${general.totalVentas.toLocaleString('es-PE', { minimumFractionDigits: 0 })}`,
          cambio: 0,
          icono: 'point_of_sale',
          color: '#6366f1',
          fondo: '#ede9fe',
        },
        {
          titulo: 'Compras del Mes',
          valor: `S/ ${general.totalCompras.toLocaleString('es-PE', { minimumFractionDigits: 0 })}`,
          cambio: 0,
          icono: 'shopping_cart',
          color: '#3b82f6',
          fondo: '#dbeafe',
        },
        {
          titulo: 'Ganancia Neta',
          valor: `S/ ${general.gananciaEstimada.toLocaleString('es-PE', { minimumFractionDigits: 0 })}`,
          cambio: 0,
          icono: 'trending_up',
          color: '#22c55e',
          fondo: '#dcfce7',
        },
        {
          titulo: 'Productos Activos',
          valor: String(general.totalProductos),
          cambio: 0,
          icono: 'inventory_2',
          color: '#f59e0b',
          fondo: '#fef3c7',
        },
      ]);

      this.stockAlertas.set(
        stockBajo.map((p) => ({
          nombre: p.nombre,
          stock: p.stock,
          minimo: p.stock_minimo,
        })),
      );

      const maxUnidades = Math.max(...productosTop.map((p) => p.cantidad), 1);
      this.productosTop.set(
        productosTop.map((p) => ({
          nombre: p.productos?.nombre ?? '',
          unidades: p.cantidad,
          total: 0,
          porcentaje: Math.round((p.cantidad / maxUnidades) * 100),
        })),
      );

      this.cargando.set(false);
    });
  }

  private csvEscapar(valor: string | number | null | undefined): string {
    if (valor == null) {
      return '';
    }
    const texto = String(valor).replace(/"/g, '""');
    return `"${texto}"`;
  }

  exportarReporte(): void {
    const kpis = this.kpis();
    const fecha = new Date().toLocaleDateString('es-PE');
    const bom = '\uFEFF';
    
    let contenidoCSV = bom;
    contenidoCSV += 'sep=,\r\n';
    contenidoCSV += 'REPORTE DEL DASHBOARD - SisVentas\r\n';
    contenidoCSV += `Fecha: ${fecha}\r\n`;
    contenidoCSV += `Período: ${this.periodoSeleccionado}\r\n\r\n`;
    
    // Agregar KPIs
    contenidoCSV += 'INDICADORES PRINCIPALES\r\n';
    contenidoCSV += 'Métrica,Valor\r\n';
    kpis.forEach((kpi) => {
      contenidoCSV += `${this.csvEscapar(kpi.titulo)},${this.csvEscapar(kpi.valor)}\r\n`;
    });
    
    // Agregar productos top
    contenidoCSV += '\r\nPRODUCTOS MÁS VENDIDOS\r\n';
    contenidoCSV += 'Ranking,Producto,Unidades,Porcentaje\r\n';
    this.productosTop().forEach((prod, idx) => {
      contenidoCSV += `${this.csvEscapar(idx + 1)},${this.csvEscapar(prod.nombre)},${this.csvEscapar(prod.unidades)},${this.csvEscapar(prod.porcentaje + '%')}\r\n`;
    });
    
    // Agregar alertas de stock
    contenidoCSV += '\r\nALERTAS DE STOCK BAJO\r\n';
    contenidoCSV += 'Producto,Stock Actual,Stock Mínimo\r\n';
    this.stockAlertas().forEach((alerta) => {
      contenidoCSV += `${this.csvEscapar(alerta.nombre)},${this.csvEscapar(alerta.stock)},${this.csvEscapar(alerta.minimo)}\r\n`;
    });
    
    const blob = new Blob([contenidoCSV], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    
    link.setAttribute('href', url);
    link.setAttribute('download', `reporte-dashboard-${fecha.replace(/\//g, '-')}.csv`);
    link.style.visibility = 'hidden';
    
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    this.snackBar.open('Reporte exportado correctamente', 'Cerrar', { duration: 3000 });
  }
}
