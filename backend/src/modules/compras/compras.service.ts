import { Injectable, NotFoundException } from '@nestjs/common';
import { SupabaseConfig } from '../../config/supabase.config';
import { KardexService } from '../kardex/kardex.service';

@Injectable()
export class ComprasService {
  constructor(
    private readonly supabaseConfig: SupabaseConfig,
    private readonly kardexService: KardexService,
  ) {}

  async obtenerHistorial(pagina: number, limite: number) {
    const supabase = this.supabaseConfig.obtenerClienteAdmin();
    const desde = (pagina - 1) * limite;
    const { data, error, count } = await supabase
      .from('compras')
      .select('*, proveedores(nombre), detalles_compra(*)', { count: 'exact' })
      .range(desde, desde + limite - 1)
      .order('creado_en', { ascending: false });
    if (error) throw new Error(error.message);
    return { datos: data, total: count, pagina, limite };
  }

  async obtenerPorId(id: string) {
    const supabase = this.supabaseConfig.obtenerClienteAdmin();
    const { data, error } = await supabase
      .from('compras')
      .select('*, proveedores(*), detalles_compra(*, productos(nombre, codigo))')
      .eq('id', id).single();
    if (error || !data) throw new NotFoundException('Compra no encontrada');
    return data;
  }

  async registrar(dto: { proveedor_id: string; items: any[]; observacion?: string }) {
    const supabase = this.supabaseConfig.obtenerClienteAdmin();

    // Calcular total de la compra
    const total = dto.items.reduce((acc, item) => acc + item.cantidad * item.precio_unitario, 0);

    // Registrar cabecera de compra
    const { data: compra, error } = await supabase
      .from('compras')
      .insert({ proveedor_id: dto.proveedor_id, total, observacion: dto.observacion, estado: 'completada' })
      .select().single();
    if (error) throw new Error(error.message);

    // Registrar ítems y actualizar stock vía Kardex
    for (const item of dto.items) {
      await supabase.from('detalles_compra').insert({
        compra_id: compra.id, producto_id: item.producto_id,
        cantidad: item.cantidad, precio_unitario: item.precio_unitario,
      });

      // Registrar movimiento en Kardex
      await this.kardexService.registrarMovimiento({
        producto_id: item.producto_id, tipo_movimiento: 'entrada',
        cantidad: item.cantidad, precio_unitario: item.precio_unitario,
        referencia_id: compra.id, tipo_referencia: 'compra',
      });

      // Actualizar stock del producto
      await supabase.rpc('incrementar_stock', {
        p_producto_id: item.producto_id,
        p_cantidad: item.cantidad,
      });
    }

    return { mensaje: 'Compra registrada exitosamente', compra };
  }
}
