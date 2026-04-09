import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from './api.service';

export interface DetalleCompra {
  producto_id: string;
  cantidad: number;
  precio_unitario: number;
  productos?: { nombre: string; codigo: string };
}

export interface Compra {
  id: string;
  numero_compra?: string;
  proveedor_id: string;
  proveedores?: { nombre: string };
  total: number;
  observacion?: string;
  estado: 'completada' | 'pendiente' | 'cancelada';
  detalles_compra?: DetalleCompra[];
  creado_en?: string;
}

export interface PaginadoCompras {
  datos: Compra[];
  total: number;
  pagina: number;
  limite: number;
}

export interface NuevaCompraDto {
  proveedor_id: string;
  items: { producto_id: string; cantidad: number; precio_unitario: number }[];
  observacion?: string;
}

@Injectable({ providedIn: 'root' })
export class ComprasService {
  constructor(private api: ApiService) {}

  obtenerHistorial(pagina = 1, limite = 10): Observable<PaginadoCompras> {
    return this.api.get<PaginadoCompras>('compras/historial', { pagina, limite });
  }

  obtenerPorId(id: string): Observable<Compra> {
    return this.api.get<Compra>(`compras/${id}`);
  }

  registrar(dto: NuevaCompraDto): Observable<{ mensaje: string; compra: Compra }> {
    return this.api.post('compras/nueva-compra', dto);
  }
}
