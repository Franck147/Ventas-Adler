import { Injectable, NotFoundException } from '@nestjs/common';
import { SupabaseConfig } from '../../config/supabase.config';
import { CrearProductoDto } from './dto/crear-producto.dto';
import { ActualizarProductoDto } from './dto/actualizar-producto.dto';

@Injectable()
export class ProductosService {
  constructor(private readonly supabaseConfig: SupabaseConfig) {}

  async obtenerTodos(pagina: number, limite: number, buscar?: string) {
    const supabase = this.supabaseConfig.obtenerClienteAdmin();
    const desde = (pagina - 1) * limite;

    let consulta = supabase
      .from('productos')
      .select('*, categorias(nombre)', { count: 'exact' })
      .eq('activo', true)
      .range(desde, desde + limite - 1)
      .order('creado_en', { ascending: false });

    if (buscar) {
      consulta = consulta.ilike('nombre', `%${buscar}%`);
    }

    const { data, error, count } = await consulta;
    if (error) throw new Error(error.message);

    return {
      datos: data,
      total: count,
      pagina,
      limite,
      totalPaginas: Math.ceil(count / limite),
    };
  }

  async obtenerPorId(id: string) {
    const supabase = this.supabaseConfig.obtenerClienteAdmin();
    const { data, error } = await supabase
      .from('productos')
      .select('*, categorias(nombre)')
      .eq('id', id)
      .single();

    if (error || !data) throw new NotFoundException('Producto no encontrado');
    return data;
  }

  async crear(crearProductoDto: CrearProductoDto) {
    const supabase = this.supabaseConfig.obtenerClienteAdmin();
    const { data, error } = await supabase
      .from('productos')
      .insert(crearProductoDto)
      .select()
      .single();

    if (error) throw new Error(error.message);
    return { mensaje: 'Producto creado exitosamente', producto: data };
  }

  async actualizar(id: string, actualizarProductoDto: ActualizarProductoDto) {
    const supabase = this.supabaseConfig.obtenerClienteAdmin();
    const { data, error } = await supabase
      .from('productos')
      .update({ ...actualizarProductoDto, actualizado_en: new Date() })
      .eq('id', id)
      .select()
      .single();

    if (error) throw new Error(error.message);
    return { mensaje: 'Producto actualizado exitosamente', producto: data };
  }

  async eliminar(id: string) {
    const supabase = this.supabaseConfig.obtenerClienteAdmin();
    const { error } = await supabase
      .from('productos')
      .update({ activo: false })
      .eq('id', id);

    if (error) throw new Error(error.message);
    return { mensaje: 'Producto eliminado exitosamente' };
  }
}
