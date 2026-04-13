import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from './api.service';

export interface Usuario {
  id: string;
  nombre: string;
  correo: string;
  rol_id?: string;
  roles?: { nombre: string };
  tipo?: string;
  activo?: boolean;
  creado_en?: string;
}

export interface NuevoUsuarioDto {
  nombre: string;
  correo: string;
  contrasena: string;
  rol_id: string;
  telefono?: string;
  tipo?: string;
}

@Injectable({ providedIn: 'root' })
export class UsuariosService {
  constructor(private api: ApiService) {}

  obtenerTodos(): Observable<Usuario[]> {
    return this.api.get<Usuario[]>('usuarios');
  }

  obtenerPorId(id: string): Observable<Usuario> {
    return this.api.get<Usuario>(`usuarios/${id}`);
  }

  crear(datos: NuevoUsuarioDto): Observable<{ mensaje: string; usuario: Usuario }> {
    return this.api.post('usuarios', datos);
  }

  actualizar(id: string, datos: Partial<Usuario>): Observable<{ mensaje: string; usuario: Usuario }> {
    return this.api.put(`usuarios/${id}`, datos);
  }

  eliminar(id: string): Observable<{ mensaje: string }> {
    return this.api.delete(`usuarios/${id}`);
  }
}
