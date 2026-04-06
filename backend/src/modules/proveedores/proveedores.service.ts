import { Injectable, NotFoundException } from '@nestjs/common';
import { SupabaseConfig } from '../../config/supabase.config';

@Injectable()
export class ProveedoresService {
  constructor(private readonly supabaseConfig: SupabaseConfig) {}

  async obtenerTodos() {
    const supabase = this.supabaseConfig.obtenerClienteAdmin();
    const { data, error } = await supabase
      .from('proveedores').select('*').eq('activo', true).order('nombre');
    if (error) throw new Error(error.message);
    return data;
  }

  async obtenerPorId(id: string) {
    const supabase = this.supabaseConfig.obtenerClienteAdmin();
    const { data, error } = await supabase.from('proveedores').select('*').eq('id', id).single();
    if (error || !data) throw new NotFoundException('Proveedor no encontrado');
    return data;
  }

  async crear(dto: any) {
    const supabase = this.supabaseConfig.obtenerClienteAdmin();
    const { data, error } = await supabase.from('proveedores').insert(dto).select().single();
    if (error) throw new Error(error.message);
    return { mensaje: 'Proveedor registrado exitosamente', proveedor: data };
  }

  async actualizar(id: string, dto: any) {
    const supabase = this.supabaseConfig.obtenerClienteAdmin();
    const { data, error } = await supabase
      .from('proveedores').update(dto).eq('id', id).select().single();
    if (error) throw new Error(error.message);
    return { mensaje: 'Proveedor actualizado exitosamente', proveedor: data };
  }

  async eliminar(id: string) {
    const supabase = this.supabaseConfig.obtenerClienteAdmin();
    const { error } = await supabase.from('proveedores').update({ activo: false }).eq('id', id);
    if (error) throw new Error(error.message);
    return { mensaje: 'Proveedor eliminado exitosamente' };
  }
}
