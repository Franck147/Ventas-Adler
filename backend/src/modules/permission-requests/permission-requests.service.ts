import { Injectable, BadRequestException } from '@nestjs/common';
import { SupabaseConfig } from '../../config/supabase.config';
import { CrearPermissionRequestDto } from './dto/crear-permission-request.dto';

@Injectable()
export class PermissionRequestsService {
  constructor(private readonly supabaseConfig: SupabaseConfig) {}

  async obtenerTodos(pagina: number, limite: number) {
    const supabase = this.supabaseConfig.obtenerClienteAdmin();
    const desde = (pagina - 1) * limite;

    const { data, error, count } = await supabase
      .from('permission_requests')
      .select('*', { count: 'exact' })
      .range(desde, desde + limite - 1)
      .order('request_date', { ascending: false });

    if (error) throw new Error(error.message);
    return { datos: data, total: count, pagina, limite };
  }

  async obtenerPorId(id: string) {
    const supabase = this.supabaseConfig.obtenerClienteAdmin();
    const { data, error } = await supabase
      .from('permission_requests')
      .select('*')
      .eq('id', id)
      .single();

    if (error || !data) throw new Error('Solicitud de permiso no encontrada');
    return data;
  }

  async crearSolicitud(dto: CrearPermissionRequestDto) {
    const supabase = this.supabaseConfig.obtenerClienteAdmin();

    // Validar que start_time sea menor a end_time
    if (dto.start_time >= dto.end_time) {
      throw new BadRequestException('La hora de inicio debe ser menor a la hora de fin');
    }

    const { data, error } = await supabase
      .from('permission_requests')
      .insert({
        user_id: dto.user_id,
        office_id: dto.office_id || null,
        permission_type_id: dto.permission_type_id || null,
        request_date: dto.request_date,
        start_time: dto.start_time,
        end_time: dto.end_time,
        description: dto.description || null,
        status: 'Pendiente',
      })
      .select()
      .single();

    if (error) throw new Error(error.message);
    return { mensaje: 'Solicitud de permiso creada exitosamente', data };
  }

  async actualizarEstado(id: string, estado: string) {
    const supabase = this.supabaseConfig.obtenerClienteAdmin();

    if (!['Pendiente', 'Aprobada', 'Rechazada', 'Cancelada'].includes(estado)) {
      throw new BadRequestException('Estado inválido');
    }

    const { data, error } = await supabase
      .from('permission_requests')
      .update({ status: estado })
      .eq('id', id)
      .select()
      .single();

    if (error) throw new Error(error.message);
    return { mensaje: 'Solicitud actualizada', data };
  }

  async eliminar(id: string) {
    const supabase = this.supabaseConfig.obtenerClienteAdmin();
    const { error } = await supabase
      .from('permission_requests')
      .delete()
      .eq('id', id);

    if (error) throw new Error(error.message);
    return { mensaje: 'Solicitud eliminada' };
  }
}
