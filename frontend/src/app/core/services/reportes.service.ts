import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from './api.service';

export interface ReporteGeneral {
  totalVentas: number;
  totalCompras: number;
  gananciaEstimada: number;
  cantidadVentas: number;
  totalProductos: number;
  productosStockBajo: number;
}

export interface VentaPeriodo {
  periodo: string;
  total: number;
  cantidad: number;
}

export interface ProductoTop {
  producto_id: string;
  productos: { nombre: string };
  cantidad: number;
}

export interface ProductoStockBajo {
  id: string;
  nombre: string;
  codigo: string;
  stock: number;
  stock_minimo: number;
}

@Injectable({ providedIn: 'root' })
export class ReportesService {
  constructor(private api: ApiService) {}

  obtenerGeneral(): Observable<ReporteGeneral> {
    return this.api.get<ReporteGeneral>('reportes/general');
  }

  ventasPorPeriodo(agrupacion: 'dia' | 'semana' | 'mes' = 'mes'): Observable<VentaPeriodo[]> {
    return this.api.get<VentaPeriodo[]>('reportes/ventas-por-periodo', { agrupacion });
  }

  productosMasVendidos(): Observable<ProductoTop[]> {
    return this.api.get<ProductoTop[]>('reportes/productos-mas-vendidos');
  }

  stockBajo(): Observable<ProductoStockBajo[]> {
    return this.api.get<ProductoStockBajo[]>('reportes/stock-bajo');
  }
}
