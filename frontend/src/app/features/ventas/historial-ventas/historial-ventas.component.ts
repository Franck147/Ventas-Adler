import { Component, signal, OnInit, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MatTableModule } from '@angular/material/table';
import { MatPaginatorModule } from '@angular/material/paginator';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatOptionModule } from '@angular/material/core';
import { MatTooltipModule } from '@angular/material/tooltip';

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
    MatTableModule,
    MatPaginatorModule,
    MatButtonModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatOptionModule,
    MatTooltipModule,
  ],
  templateUrl: './historial-ventas.component.html',
  styleUrl: './historial-ventas.component.scss',
})
export class HistorialVentasComponent implements OnInit {
  readonly ventas = signal<Venta[]>([]);
  readonly columnas = ['numero', 'fecha', 'cliente', 'items', 'subtotal', 'total', 'tipoPago', 'estado', 'acciones'];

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
