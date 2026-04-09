import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from './api.service';

export interface Proveedor {
  id: string;
  nombre: string;
  ruc?: string;
  contacto?: string;
  telefono?: string;
  correo?: string;
  direccion?: string;
  notas?: string;
  activo: boolean;
  creado_en?: string;
}

@Injectable({ providedIn: 'root' })
export class ProveedoresService {
  constructor(private api: ApiService) {}

  obtenerTodos(): Observable<Proveedor[]> {
    return this.api.get<Proveedor[]>('proveedores');
  }

  obtenerPorId(id: string): Observable<Proveedor> {
    return this.api.get<Proveedor>(`proveedores/${id}`);
  }

  crear(datos: Partial<Proveedor>): Observable<{ mensaje: string; proveedor: Proveedor }> {
    return this.api.post('proveedores', datos);
  }

  actualizar(id: string, datos: Partial<Proveedor>): Observable<{ mensaje: string; proveedor: Proveedor }> {
    return this.api.put(`proveedores/${id}`, datos);
  }

  eliminar(id: string): Observable<{ mensaje: string }> {
    return this.api.delete(`proveedores/${id}`);
  }
}
