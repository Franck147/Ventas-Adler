import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { SupabaseConfig } from '../../config/supabase.config';
import { KardexService } from '../kardex/kardex.service';

@Injectable()
export class VentasService {
  constructor(
    private readonly supabaseConfig: SupabaseConfig,
    private readonly kardexService: KardexService,
  ) {}

  async obtenerHistorial(pagina: number, limite: number, desde?: string, hasta?: string) {
    const supabase = this.supabaseConfig.obtenerClienteAdmin();
    const desdeIndex = (pagina - 1) * limite;

    let consulta = supabase
      .from('ventas')
      .select('*, usuarios(nombre), detalles_venta(*)', { count: 'exact' })
      .range(desdeIndex, desdeIndex + limite - 1)
      .order('creado_en', { ascending: false });

    if (desde) consulta = consulta.gte('creado_en', desde);
    if (hasta) consulta = consulta.lte('creado_en', hasta);

    const { data, error, count } = await consulta;
    if (error) throw new Error(error.message);
    return { datos: data, total: count, pagina, limite };
  }

  async obtenerPorId(id: string) {
    const supabase = this.supabaseConfig.obtenerClienteAdmin();
    const { data, error } = await supabase
      .from('ventas')
      .select('*, detalles_venta(*, productos(nombre, codigo))')
      .eq('id', id).single();
    if (error || !data) throw new NotFoundException('Venta no encontrada');
    return data;
  }

  async registrar(dto: {
    cliente_id?: string;
    items: { producto_id: string; cantidad: number; precio_unitario: number }[];
    tipo_pago: string;
    descuento?: number;
  }) {
    const supabase = this.supabaseConfig.obtenerClienteAdmin();

    // Verificar stock disponible antes de procesar
    for (const item of dto.items) {
      const { data: producto } = await supabase
        .from('productos').select('stock, nombre').eq('id', item.producto_id).single();
      if (!producto || producto.stock < item.cantidad) {
        throw new BadRequestException(
          `Stock insuficiente para el producto: ${producto?.nombre || item.producto_id}`,
        );
      }
    }

    const subtotal = dto.items.reduce((acc, i) => acc + i.cantidad * i.precio_unitario, 0);
    const descuento = dto.descuento || 0;
    const total = subtotal - descuento;

    // Registrar cabecera de venta
    const { data: venta, error } = await supabase
      .from('ventas')
      .insert({ cliente_id: dto.cliente_id, subtotal, descuento, total, tipo_pago: dto.tipo_pago, estado: 'completada' })
      .select().single();
    if (error) throw new Error(error.message);

    // Registrar ítems, Kardex y actualizar stock
    for (const item of dto.items) {
      await supabase.from('detalles_venta').insert({
        venta_id: venta.id, producto_id: item.producto_id,
        cantidad: item.cantidad, precio_unitario: item.precio_unitario,
        subtotal: item.cantidad * item.precio_unitario,
      });

      await this.kardexService.registrarMovimiento({
        producto_id: item.producto_id, tipo_movimiento: 'salida',
        cantidad: item.cantidad, precio_unitario: item.precio_unitario,
        referencia_id: venta.id, tipo_referencia: 'venta',
      });

      await supabase.rpc('decrementar_stock', {
        p_producto_id: item.producto_id,
        p_cantidad: item.cantidad,
      });
    }

    return { mensaje: 'Venta registrada exitosamente', venta };
  }
}
