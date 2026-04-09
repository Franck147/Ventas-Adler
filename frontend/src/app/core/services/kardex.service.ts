import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from './api.service';

export interface MovimientoKardex {
  id: string;
  producto_id: string;
  productos?: { nombre: string; codigo: string };
  tipo_movimiento: 'entrada' | 'salida' | 'ajuste';
  cantidad: number;
  precio_unitario: number;
  tipo_referencia?: string;
  observacion?: string;
  creado_en?: string;
}

export interface PaginadoKardex {
  datos: MovimientoKardex[];
  total: number;
  pagina: number;
  limite: number;
}

@Injectable({ providedIn: 'root' })
export class KardexService {
  constructor(private api: ApiService) {}

  obtenerHistorial(pagina = 1, limite = 20, tipo?: string): Observable<PaginadoKardex> {
    return this.api.get<PaginadoKardex>('kardex', { pagina, limite, tipo });
  }

  obtenerPorProducto(productoId: string): Observable<MovimientoKardex[]> {
    return this.api.get<MovimientoKardex[]>(`kardex/producto/${productoId}`);
  }
}
