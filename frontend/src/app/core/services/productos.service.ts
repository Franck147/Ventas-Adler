import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from './api.service';

export interface Producto {
  id: string;
  codigo: string;
  nombre: string;
  descripcion?: string;
  categoria_id: string;
  categorias?: { nombre: string };
  precio_compra: number;
  precio_venta: number;
  stock: number;
  stock_minimo: number;
  activo: boolean;
  creado_en?: string;
}

export interface PaginadoProductos {
  datos: Producto[];
  total: number;
  pagina: number;
  limite: number;
  totalPaginas: number;
}

@Injectable({ providedIn: 'root' })
export class ProductosService {
  constructor(private api: ApiService) {}

  obtenerTodos(pagina = 1, limite = 50, buscar?: string): Observable<PaginadoProductos> {
    return this.api.get<PaginadoProductos>('productos', { pagina, limite, buscar });
  }

  obtenerPorId(id: string): Observable<Producto> {
    return this.api.get<Producto>(`productos/${id}`);
  }

  crear(datos: Partial<Producto>): Observable<{ mensaje: string; producto: Producto }> {
    return this.api.post('productos', datos);
  }

  actualizar(id: string, datos: Partial<Producto>): Observable<{ mensaje: string; producto: Producto }> {
    return this.api.put(`productos/${id}`, datos);
  }

  eliminar(id: string): Observable<{ mensaje: string }> {
    return this.api.delete(`productos/${id}`);
  }
}
