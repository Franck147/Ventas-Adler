import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from './api.service';

export interface Rol {
  id: string;
  nombre: string;
  descripcion?: string;
  permisos_roles?: { permiso: string }[];
  // Campos adicionales para las tarjetas de la lista
  totalUsuarios?: number;
  esProtegido?: boolean;
  permisos?: string[]; // Para el manejo simplificado en el frontend
}

@Injectable({ providedIn: 'root' })
export class RolesService {
  constructor(private api: ApiService) {}

  obtenerTodos(): Observable<Rol[]> {
    return this.api.get<Rol[]>('roles');
  }

  obtenerPermisos(rolId: string): Observable<Rol> {
    return this.api.get<Rol>(`roles/${rolId}/permisos`);
  }

  crear(datos: Partial<Rol>): Observable<{ mensaje: string; rol: Rol }> {
    return this.api.post('roles', datos);
  }

  actualizarPermisos(rolId: string, permisos: string[]): Observable<{ mensaje: string }> {
    return this.api.put(`roles/${rolId}/permisos`, { permisos });
  }

  // === MÉTODO AGREGADO PARA ELIMINAR ===
  eliminar(rolId: string): Observable<{ mensaje: string }> {
    return this.api.delete<{ mensaje: string }>(`roles/${rolId}`);
  }
}