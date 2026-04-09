import { Component, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { MatTableModule } from '@angular/material/table';
import { MatPaginatorModule } from '@angular/material/paginator';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { catchError, EMPTY } from 'rxjs';
import { KardexService } from '../../../../core/services/kardex.service';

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
    MatSnackBarModule,
  ],
  templateUrl: './movimientos-producto.component.html',
  styleUrl: './movimientos-producto.component.scss',
})
export class MovimientosProductoComponent implements OnInit {
  readonly columnas = ['fecha', 'tipo', 'cantidad', 'stockAnterior', 'stockPosterior', 'precioUnitario', 'total', 'origen'];
  readonly productoId = signal('');
  readonly nombreProducto = signal('');
  readonly stockActual = signal(0);
  readonly totalEntradas = signal(0);
  readonly totalSalidas = signal(0);
  readonly movimientos = signal<any[]>([]);
  readonly cargando = signal(false);

  constructor(
    private route: ActivatedRoute,
    private snackBar: MatSnackBar,
    private kardexService: KardexService,
  ) {}

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id') || '';
    this.productoId.set(id);

    if (!id) {
      this.snackBar.open('ID de producto no especificado', 'Cerrar', { duration: 4000 });
      return;
    }

    this.cargando.set(true);
    this.kardexService.obtenerPorProducto(id).pipe(
      catchError(() => {
        this.snackBar.open('Error al cargar los movimientos del producto', 'Cerrar', { duration: 4000 });
        this.cargando.set(false);
        return EMPTY;
      }),
    ).subscribe((datos) => {
      if (datos.length > 0) {
        const productoRelacionado = datos[0].productos;
        const nombreProducto = Array.isArray(productoRelacionado)
          ? productoRelacionado[0]?.nombre
          : productoRelacionado?.nombre;
        this.nombreProducto.set(nombreProducto ?? '');
      }

      const mapped = datos.map((m) => ({
        id: m.id,
        fecha: m.creado_en ? new Date(m.creado_en).toLocaleString('es-PE') : '',
        tipo: m.tipo_movimiento,
        cantidad: m.cantidad,
        stockAnterior: null,
        stockPosterior: null,
        precioUnitario: m.precio_unitario,
        total: m.cantidad * m.precio_unitario,
        origen: m.tipo_referencia ?? m.observacion ?? '',
      }));

      this.movimientos.set(mapped);
      this.totalEntradas.set(
        datos.filter((m) => m.tipo_movimiento === 'entrada').reduce((acc, m) => acc + m.cantidad, 0),
      );
      this.totalSalidas.set(
        datos.filter((m) => m.tipo_movimiento === 'salida').reduce((acc, m) => acc + m.cantidad, 0),
      );
      this.cargando.set(false);
    });
  }
}
