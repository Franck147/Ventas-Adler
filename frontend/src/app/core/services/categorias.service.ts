import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from './api.service';

export interface Categoria {
  id: string;
  nombre: string;
  descripcion?: string;
  activo: boolean;
  productos?: { count: number }[];
}

@Injectable({ providedIn: 'root' })
export class CategoriasService {
  constructor(private api: ApiService) {}

  obtenerTodas(): Observable<Categoria[]> {
    return this.api.get<Categoria[]>('categorias');
  }

  obtenerPorId(id: string): Observable<Categoria> {
    return this.api.get<Categoria>(`categorias/${id}`);
  }

  crear(datos: Partial<Categoria>): Observable<{ mensaje: string; categoria: Categoria }> {
    return this.api.post('categorias', datos);
  }

  actualizar(id: string, datos: Partial<Categoria>): Observable<{ mensaje: string; categoria: Categoria }> {
    return this.api.put(`categorias/${id}`, datos);
  }

  eliminar(id: string): Observable<{ mensaje: string }> {
    return this.api.delete(`categorias/${id}`);
  }
}
