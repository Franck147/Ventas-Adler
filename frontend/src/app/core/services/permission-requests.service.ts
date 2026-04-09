import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from './api.service';

export interface PermissionRequest {
  id: string;
  user_id: string;
  office_id?: string;
  permission_type_id?: string;
  request_date: string;
  start_time: string;
  end_time: string;
  status: 'Pendiente' | 'Aprobada' | 'Rechazada' | 'Cancelada';
  description?: string;
  created_at?: string;
  updated_at?: string;
}

export interface CrearPermissionRequestDto {
  user_id: string;
  office_id?: string;
  permission_type_id?: string;
  request_date: string;
  startTime: string;
  endTime: string;
  description?: string;
}

export interface PaginadoPermissionRequests {
  datos: PermissionRequest[];
  total: number;
  pagina: number;
  limite: number;
}

@Injectable({ providedIn: 'root' })
export class PermissionRequestsService {
  constructor(private api: ApiService) {}

  obtenerTodos(pagina = 1, limite = 10): Observable<PaginadoPermissionRequests> {
    return this.api.get<PaginadoPermissionRequests>('permission-requests', { pagina, limite });
  }

  obtenerPorId(id: string): Observable<PermissionRequest> {
    return this.api.get<PermissionRequest>(`permission-requests/${id}`);
  }

  crear(dto: any): Observable<{ mensaje: string; data: PermissionRequest }> {
    const payload = {
      user_id: dto.user_id || dto.userId,
      office_id: dto.office_id || dto.officeId || null,
      permission_type_id: dto.permission_type_id || dto.permissionTypeId || null,
      request_date: dto.request_date || dto.requestDate,
      start_time: dto.start_time || dto.startTime,
      end_time: dto.end_time || dto.endTime,
      description: dto.description || dto.descripcion,
    };
    return this.api.post('permission-requests', payload);
  }

  actualizarEstado(id: string, estado: string): Observable<{ mensaje: string; data: PermissionRequest }> {
    return this.api.put(`permission-requests/${id}/estado`, { estado });
  }

  eliminar(id: string): Observable<{ mensaje: string }> {
    return this.api.delete(`permission-requests/${id}`);
  }
}
