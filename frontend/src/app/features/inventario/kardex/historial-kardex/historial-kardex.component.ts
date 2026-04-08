import { Component, signal, OnInit } from '@angular/core';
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
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';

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
    MatSnackBarModule,
  ],
  templateUrl: './historial-kardex.component.html',
  styleUrl: './historial-kardex.component.scss',
})
export class HistorialKardexComponent implements OnInit {
  readonly columnas = ['fecha', 'producto', 'tipo', 'cantidad', 'precioUnitario', 'total', 'referencia'];
  readonly movimientos = signal<MovimientoKardex[]>([]);
  readonly totalEntradas = signal(0);
  readonly totalSalidas = signal(0);
  readonly totalAjustes = signal(0);

  constructor(private snackBar: MatSnackBar) {}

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

  exportar(): void {
    this.snackBar.open('Exportando historial...', 'Cerrar', { duration: 3000 });
  }
}
