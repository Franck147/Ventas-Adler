import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from './api.service';

export interface Rol {
  id: string;
  nombre: string;
  descripcion?: string;
  permisos_roles?: { permiso: string }[];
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
}
