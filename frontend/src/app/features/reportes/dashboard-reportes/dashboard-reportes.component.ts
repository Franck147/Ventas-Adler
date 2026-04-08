import { Component, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatOptionModule } from '@angular/material/core';
import { MatTooltipModule } from '@angular/material/tooltip';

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
  readonly maxValor = signal(15000);

  periodoSeleccionado = 'mes';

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
