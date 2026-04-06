import { Controller, Get, Post, Body, Param, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { ComprasService } from './compras.service';
import { AuthGuard } from '../../common/guards/auth.guard';

@ApiTags('compras')
@ApiBearerAuth()
@UseGuards(AuthGuard)
@Controller('compras')
export class ComprasController {
  constructor(private readonly comprasService: ComprasService) {}

  @Get('historial')
  @ApiOperation({ summary: 'Historial de compras / facturas de entrada' })
  @ApiQuery({ name: 'pagina', required: false, type: Number })
  @ApiQuery({ name: 'limite', required: false, type: Number })
  obtenerHistorial(@Query('pagina') pagina = 1, @Query('limite') limite = 10) {
    return this.comprasService.obtenerHistorial(+pagina, +limite);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtener detalle de una compra' })
  obtenerPorId(@Param('id') id: string) { return this.comprasService.obtenerPorId(id); }

  @Post('nueva-compra')
  @ApiOperation({ summary: 'Registrar nueva compra / ingreso de stock' })
  registrar(@Body() dto: any) { return this.comprasService.registrar(dto); }
}
