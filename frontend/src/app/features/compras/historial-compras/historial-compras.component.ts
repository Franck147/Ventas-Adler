import { Component, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MatTableModule } from '@angular/material/table';
import { MatPaginatorModule } from '@angular/material/paginator';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';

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
    MatTableModule,
    MatPaginatorModule,
    MatButtonModule,
    MatIconModule,
    MatTooltipModule,
  ],
  templateUrl: './historial-compras.component.html',
  styleUrl: './historial-compras.component.scss',
})
export class HistorialComprasComponent implements OnInit {
  readonly compras = signal<Compra[]>([]);
  readonly totalMes = signal(0);
  readonly columnas = ['numero', 'fecha', 'proveedor', 'items', 'total', 'estado', 'acciones'];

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
