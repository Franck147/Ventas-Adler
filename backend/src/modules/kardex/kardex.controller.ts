import { Controller, Get, Param, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { KardexService } from './kardex.service';
import { AuthGuard } from '../../common/guards/auth.guard';

@ApiTags('kardex')
@ApiBearerAuth()
@UseGuards(AuthGuard)
@Controller('kardex')
export class KardexController {
  constructor(private readonly kardexService: KardexService) {}

  @Get()
  @ApiOperation({ summary: 'Historial general de movimientos Kardex' })
  @ApiQuery({ name: 'pagina', required: false, type: Number })
  @ApiQuery({ name: 'limite', required: false, type: Number })
  @ApiQuery({ name: 'tipo', required: false, enum: ['entrada', 'salida', 'ajuste'] })
  obtenerHistorial(
    @Query('pagina') pagina = 1,
    @Query('limite') limite = 20,
    @Query('tipo') tipo?: string,
  ) {
    return this.kardexService.obtenerHistorial(+pagina, +limite, tipo);
  }

  @Get('producto/:productoId')
  @ApiOperation({ summary: 'Movimientos de un producto específico' })
  obtenerPorProducto(@Param('productoId') productoId: string) {
    return this.kardexService.obtenerPorProducto(productoId);
  }
}
