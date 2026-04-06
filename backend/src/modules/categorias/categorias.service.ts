import { Injectable, NotFoundException } from '@nestjs/common';
import { SupabaseConfig } from '../../config/supabase.config';

@Injectable()
export class CategoriasService {
  constructor(private readonly supabaseConfig: SupabaseConfig) {}

  async obtenerTodas() {
    const supabase = this.supabaseConfig.obtenerClienteAdmin();
    const { data, error } = await supabase
      .from('categorias')
      .select('*, productos(count)')
      .eq('activo', true)
      .order('nombre');
    if (error) throw new Error(error.message);
    return data;
  }

  async obtenerPorId(id: string) {
    const supabase = this.supabaseConfig.obtenerClienteAdmin();
    const { data, error } = await supabase
      .from('categorias').select('*').eq('id', id).single();
    if (error || !data) throw new NotFoundException('Categoría no encontrada');
    return data;
  }

  async crear(dto: any) {
    const supabase = this.supabaseConfig.obtenerClienteAdmin();
    const { data, error } = await supabase.from('categorias').insert(dto).select().single();
    if (error) throw new Error(error.message);
    return { mensaje: 'Categoría creada exitosamente', categoria: data };
  }

  async actualizar(id: string, dto: any) {
    const supabase = this.supabaseConfig.obtenerClienteAdmin();
    const { data, error } = await supabase
      .from('categorias').update(dto).eq('id', id).select().single();
    if (error) throw new Error(error.message);
    return { mensaje: 'Categoría actualizada exitosamente', categoria: data };
  }

  async eliminar(id: string) {
    const supabase = this.supabaseConfig.obtenerClienteAdmin();
    const { error } = await supabase.from('categorias').update({ activo: false }).eq('id', id);
    if (error) throw new Error(error.message);
    return { mensaje: 'Categoría eliminada exitosamente' };
  }
}
