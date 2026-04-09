import { Injectable } from '@nestjs/common';
import { SupabaseConfig } from '../../config/supabase.config';

@Injectable()
export class ReportesService {
  constructor(private readonly supabaseConfig: SupabaseConfig) {}

  async obtenerGeneral(desde?: string, hasta?: string) {
    const supabase = this.supabaseConfig.obtenerClienteAdmin();

    const [ventas, compras, productosActivos] = await Promise.all([
      supabase.from('ventas').select('total').eq('estado', 'completada'),
      supabase.from('compras').select('total').eq('estado', 'completada'),
      supabase.from('productos').select('id, stock, stock_minimo', { count: 'exact' }).eq('activo', true),
    ]);

    if (ventas.error || compras.error || productosActivos.error) {
      throw new Error(ventas.error?.message || compras.error?.message || productosActivos.error?.message || 'Error al obtener métricas');
    }

    const totalVentas = ventas.data?.reduce((acc, v) => acc + Number(v.total ?? 0), 0) || 0;
    const totalCompras = compras.data?.reduce((acc, c) => acc + Number(c.total ?? 0), 0) || 0;
    const totalProductos = productosActivos.count || 0;
    const productosStockBajo = productosActivos.data?.filter((producto) =>
      Number(producto.stock ?? 0) <= Number(producto.stock_minimo ?? 0),
    ).length || 0;

    return {
      totalVentas,
      totalCompras,
      gananciaEstimada: totalVentas - totalCompras,
      cantidadVentas: ventas.data?.length || 0,
      totalProductos,
      productosStockBajo,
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
      .select('producto_id, productos(nombre), cantidad');

    if (error) throw new Error(error.message);

    const acumulado: Record<string, { producto_id: string; productos: { nombre: string }; cantidad: number }> = {};
    (data || []).forEach((fila) => {
      const id = fila.producto_id;
      const cantidad = Number(fila.cantidad ?? 0);
      const nombreProducto = Array.isArray(fila.productos)
        ? fila.productos[0]?.nombre
        : undefined;

      if (!id) {
        return;
      }

      if (!acumulado[id]) {
        acumulado[id] = {
          producto_id: id,
          productos: { nombre: nombreProducto ?? '' },
          cantidad,
        };
      } else {
        acumulado[id].cantidad += cantidad;
      }
    });

    return Object.values(acumulado)
      .sort((a, b) => b.cantidad - a.cantidad)
      .slice(0, 10);
  }

  async stockBajo() {
    const supabase = this.supabaseConfig.obtenerClienteAdmin();
    const { data, error } = await supabase
      .from('productos')
      .select('id, nombre, codigo, stock, stock_minimo')
      .eq('activo', true);

    if (error) throw new Error(error.message);

    return (data || []).filter((producto) =>
      Number(producto.stock ?? 0) <= Number(producto.stock_minimo ?? 0),
    );
  }
}
