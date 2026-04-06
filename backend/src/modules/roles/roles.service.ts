import { Injectable } from '@nestjs/common';
import { SupabaseConfig } from '../../config/supabase.config';

@Injectable()
export class RolesService {
  constructor(private readonly supabaseConfig: SupabaseConfig) {}

  async obtenerTodos() {
    const supabase = this.supabaseConfig.obtenerClienteAdmin();
    const { data, error } = await supabase.from('roles').select('*').order('nombre');
    if (error) throw new Error(error.message);
    return data;
  }

  async obtenerPermisos(rolId: string) {
    const supabase = this.supabaseConfig.obtenerClienteAdmin();
    const { data, error } = await supabase
      .from('roles').select('*, permisos_roles(*)').eq('id', rolId).single();
    if (error) throw new Error(error.message);
    return data;
  }

  async crear(dto: any) {
    const supabase = this.supabaseConfig.obtenerClienteAdmin();
    const { data, error } = await supabase.from('roles').insert(dto).select().single();
    if (error) throw new Error(error.message);
    return { mensaje: 'Rol creado exitosamente', rol: data };
  }

  async actualizarPermisos(rolId: string, dto: { permisos: string[] }) {
    const supabase = this.supabaseConfig.obtenerClienteAdmin();
    // Eliminar permisos anteriores
    await supabase.from('permisos_roles').delete().eq('rol_id', rolId);
    // Insertar nuevos permisos
    const permisos = dto.permisos.map((permiso) => ({ rol_id: rolId, permiso }));
    const { error } = await supabase.from('permisos_roles').insert(permisos);
    if (error) throw new Error(error.message);
    return { mensaje: 'Permisos actualizados exitosamente' };
  }
}
