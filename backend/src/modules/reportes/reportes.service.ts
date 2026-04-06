import { Injectable } from '@nestjs/common';
import { SupabaseConfig } from '../../config/supabase.config';

@Injectable()
export class ReportesService {
  constructor(private readonly supabaseConfig: SupabaseConfig) {}

  async obtenerGeneral(desde?: string, hasta?: string) {
    const supabase = this.supabaseConfig.obtenerClienteAdmin();

    // Consultas paralelas para el dashboard
    const [ventas, compras, productos, stockBajo] = await Promise.all([
      supabase.from('ventas').select('total').eq('estado', 'completada'),
      supabase.from('compras').select('total').eq('estado', 'completada'),
      supabase.from('productos').select('id', { count: 'exact' }).eq('activo', true),
      supabase.from('productos').select('id', { count: 'exact' })
        .filter('stock', 'lt', supabase.rpc('get_stock_minimo')),
    ]);

    const totalVentas = ventas.data?.reduce((acc, v) => acc + v.total, 0) || 0;
    const totalCompras = compras.data?.reduce((acc, c) => acc + c.total, 0) || 0;

    return {
      totalVentas,
      totalCompras,
      gananciaEstimada: totalVentas - totalCompras,
      cantidadVentas: ventas.data?.length || 0,
      totalProductos: productos.count || 0,
      productosStockBajo: stockBajo.count || 0,
    };
  }

  async ventasPorPeriodo(agrupacion: string) {
    const supabase = this.supabaseConfig.obtenerClienteAdmin();
    const { data, error } = await supabase.rpc('ventas_por_periodo', { p_agrupacion: agrupacion });
    if (error) throw new Error(error.message);
    return data;
  }

  async productosMasVendidos() {
    const supabase = this.supabaseConfig.obtenerClienteAdmin();
    const { data, error } = await supabase
      .from('detalles_venta')
      .select('producto_id, productos(nombre), cantidad.sum()')
      .limit(10);
    if (error) throw new Error(error.message);
    return data;
  }

  async stockBajo() {
    const supabase = this.supabaseConfig.obtenerClienteAdmin();
    const { data, error } = await supabase
      .from('productos')
      .select('id, nombre, codigo, stock, stock_minimo')
      .filter('stock', 'lte', 'stock_minimo')
      .eq('activo', true);
    if (error) throw new Error(error.message);
    return data;
  }
}
