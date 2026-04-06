import { Injectable } from '@nestjs/common';
import { SupabaseConfig } from '../../config/supabase.config';

@Injectable()
export class KardexService {
  constructor(private readonly supabaseConfig: SupabaseConfig) {}

  async obtenerHistorial(pagina: number, limite: number, tipo?: string) {
    const supabase = this.supabaseConfig.obtenerClienteAdmin();
    const desde = (pagina - 1) * limite;

    let consulta = supabase
      .from('kardex')
      .select('*, productos(nombre, codigo)', { count: 'exact' })
      .range(desde, desde + limite - 1)
      .order('creado_en', { ascending: false });

    if (tipo) consulta = consulta.eq('tipo_movimiento', tipo);

    const { data, error, count } = await consulta;
    if (error) throw new Error(error.message);
    return { datos: data, total: count, pagina, limite };
  }

  async obtenerPorProducto(productoId: string) {
    const supabase = this.supabaseConfig.obtenerClienteAdmin();
    const { data, error } = await supabase
      .from('kardex')
      .select('*')
      .eq('producto_id', productoId)
      .order('creado_en', { ascending: false });
    if (error) throw new Error(error.message);
    return data;
  }

  async registrarMovimiento(movimiento: {
    producto_id: string;
    tipo_movimiento: 'entrada' | 'salida' | 'ajuste';
    cantidad: number;
    precio_unitario: number;
    referencia_id?: string;
    tipo_referencia?: string;
    observacion?: string;
  }) {
    const supabase = this.supabaseConfig.obtenerClienteAdmin();
    const { data, error } = await supabase.from('kardex').insert(movimiento).select().single();
    if (error) throw new Error(error.message);
    return data;
  }
}
