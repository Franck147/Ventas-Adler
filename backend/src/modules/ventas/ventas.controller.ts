import { Controller, Get, Post, Body, Param, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { VentasService } from './ventas.service';
import { AuthGuard } from '../../common/guards/auth.guard';

@ApiTags('ventas')
@ApiBearerAuth()
@UseGuards(AuthGuard)
@Controller('ventas')
export class VentasController {
  constructor(private readonly ventasService: VentasService) {}

  @Get('historial')
  @ApiOperation({ summary: 'Historial de ventas / comprobantes' })
  @ApiQuery({ name: 'pagina', required: false, type: Number })
  @ApiQuery({ name: 'limite', required: false, type: Number })
  @ApiQuery({ name: 'desde', required: false, type: String, description: 'Fecha inicio (ISO)' })
  @ApiQuery({ name: 'hasta', required: false, type: String, description: 'Fecha fin (ISO)' })
  obtenerHistorial(
    @Query('pagina') pagina = 1,
    @Query('limite') limite = 10,
    @Query('desde') desde?: string,
    @Query('hasta') hasta?: string,
  ) {
    return this.ventasService.obtenerHistorial(+pagina, +limite, desde, hasta);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtener detalle de una venta' })
  obtenerPorId(@Param('id') id: string) { return this.ventasService.obtenerPorId(id); }

  @Post('nueva')
  @ApiOperation({ summary: 'Registrar nueva venta desde el punto de venta (POS)' })
  registrar(@Body() dto: any) { return this.ventasService.registrar(dto); }
}
