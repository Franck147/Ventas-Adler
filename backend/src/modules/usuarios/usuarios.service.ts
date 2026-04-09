import { Injectable, NotFoundException } from '@nestjs/common';
import { SupabaseConfig } from '../../config/supabase.config';

@Injectable()
export class UsuariosService {
  constructor(private readonly supabaseConfig: SupabaseConfig) {}

  async obtenerTodos() {
    const supabase = this.supabaseConfig.obtenerClienteAdmin();
    const { data, error } = await supabase
      .from('perfiles').select('*, roles(nombre)').order('nombre');
    if (error) throw new Error(error.message);
    return data;
  }

  async obtenerPorId(id: string) {
    const supabase = this.supabaseConfig.obtenerClienteAdmin();
    const { data, error } = await supabase
      .from('perfiles').select('*, roles(*)').eq('id', id).single();
    if (error || !data) throw new NotFoundException('Usuario no encontrado');
    return data;
  }

  async crear(dto: any) {
    const supabase = this.supabaseConfig.obtenerClienteAdmin();
    const { data: authUser, error: authError } = await supabase.auth.admin.createUser({
      email: dto.correo, password: dto.contrasena,
      user_metadata: { nombre: dto.nombre }, email_confirm: true,
    });
    if (authError) throw new Error(authError.message);

    const { data, error } = await supabase.from('perfiles').insert({
      id: authUser.user.id,
      nombre: dto.nombre,
      correo: dto.correo,
      rol_id: dto.rol_id || null,
      telefono: dto.telefono || null,
      tipo: dto.tipo || 'usuario',
    }).select().single();
    if (error) throw new Error(error.message);

    return { mensaje: 'Usuario creado exitosamente', usuario: data };
  }

  async actualizar(id: string, dto: any) {
    const supabase = this.supabaseConfig.obtenerClienteAdmin();
    const { data, error } = await supabase
      .from('perfiles').update(dto).eq('id', id).select().single();
    if (error) throw new Error(error.message);
    return { mensaje: 'Usuario actualizado exitosamente', usuario: data };
  }

  async eliminar(id: string) {
    const supabase = this.supabaseConfig.obtenerClienteAdmin();
    await supabase.auth.admin.deleteUser(id);
    return { mensaje: 'Usuario eliminado exitosamente' };
  }
}
