import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from './api.service';

export interface DetalleVenta {
  producto_id: string;
  cantidad: number;
  precio_unitario: number;
  subtotal: number;
  productos?: { nombre: string; codigo: string };
}

export interface Venta {
  id: string;
  numero?: string;
  numero_venta?: string;
  cliente_id?: string;
  usuarios?: { nombre: string };
  subtotal: number;
  descuento: number;
  total: number;
  tipo_pago: 'efectivo' | 'tarjeta' | 'transferencia';
  estado: 'completada' | 'anulada' | 'pendiente';
  detalles_venta?: DetalleVenta[];
  creado_en?: string;
}

export interface PaginadoVentas {
  datos: Venta[];
  total: number;
  pagina: number;
  limite: number;
}

export interface NuevaVentaDto {
  cliente_id?: string;
  items: { producto_id: string; cantidad: number; precio_unitario: number }[];
  tipo_pago: string;
  descuento?: number;
}

@Injectable({ providedIn: 'root' })
export class VentasService {
  constructor(private api: ApiService) {}

  obtenerHistorial(pagina = 1, limite = 10, desde?: string, hasta?: string): Observable<PaginadoVentas> {
    return this.api.get<PaginadoVentas>('ventas/historial', { pagina, limite, desde, hasta });
  }

  obtenerPorId(id: string): Observable<Venta> {
    return this.api.get<Venta>(`ventas/${id}`);
  }

  registrar(dto: NuevaVentaDto): Observable<{ mensaje: string; venta: Venta }> {
    return this.api.post('ventas/nueva', dto);
  }
}
