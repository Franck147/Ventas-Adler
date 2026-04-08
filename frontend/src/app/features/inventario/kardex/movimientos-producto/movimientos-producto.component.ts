import { Component, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { MatTableModule } from '@angular/material/table';
import { MatPaginatorModule } from '@angular/material/paginator';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

/** Movimientos de un producto específico en el Kardex */
@Component({
  selector: 'app-movimientos-producto',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    MatTableModule,
    MatPaginatorModule,
    MatButtonModule,
    MatIconModule,
  ],
  templateUrl: './movimientos-producto.component.html',
  styleUrl: './movimientos-producto.component.scss',
})
export class MovimientosProductoComponent implements OnInit {
  readonly columnas = ['fecha', 'tipo', 'cantidad', 'stockAnterior', 'stockPosterior', 'precioUnitario', 'total', 'origen'];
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
