import { Injectable, BadRequestException, InternalServerErrorException } from '@nestjs/common';
import { SupabaseConfig } from '../../config/supabase.config';

@Injectable()
export class RolesService {
  constructor(private readonly supabaseConfig: SupabaseConfig) {}

  async obtenerTodos() {
    const supabase = this.supabaseConfig.obtenerClienteAdmin();
    const { data, error } = await supabase.from('roles').select('*').order('nombre');
    if (error) throw new InternalServerErrorException(`Error obteniendo roles: ${error.message}`);
    return data;
  }

  async obtenerPermisos(rolId: string) {
    const supabase = this.supabaseConfig.obtenerClienteAdmin();
    const { data, error } = await supabase
      .from('roles').select('*, permisos_roles(*)').eq('id', rolId).single();
    if (error) throw new InternalServerErrorException(`Error obteniendo permisos: ${error.message}`);
    return data;
  }

  async crear(dto: any) {
    const supabase = this.supabaseConfig.obtenerClienteAdmin();
    const { data, error } = await supabase.from('roles').insert(dto).select().single();
    if (error) throw new BadRequestException(`Error creando rol: ${error.message}`);
    return { mensaje: 'Rol creado exitosamente', rol: data };
  }

  async actualizarPermisos(rolId: string, dto: { permisos: string[] }) {
    const supabase = this.supabaseConfig.obtenerClienteAdmin();
    await supabase.from('permisos_roles').delete().eq('rol_id', rolId);
    const permisos = dto.permisos.map((permiso) => ({ rol_id: rolId, permiso }));
    const { error } = await supabase.from('permisos_roles').insert(permisos);
    if (error) throw new InternalServerErrorException(`Error actualizando permisos: ${error.message}`);
    return { mensaje: 'Permisos actualizados exitosamente' };
  }

  // === NUEVO MÉTODO PARA ELIMINAR ===
  async eliminar(rolId: string) {
    const supabase = this.supabaseConfig.obtenerClienteAdmin();
    
    const { error } = await supabase
      .from('roles')
      .delete()
      .eq('id', rolId);

    if (error) {
      // Error de llave foránea (rol asignado a usuarios)
      if (error.code === '23503') {
        throw new BadRequestException('No se puede eliminar el rol: tiene usuarios o permisos asociados.');
      }
      throw new InternalServerErrorException(`Error al eliminar: ${error.message}`);
    }

    return { mensaje: 'Rol eliminado exitosamente' };
  }
}