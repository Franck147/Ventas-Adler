import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { ReportesService } from './reportes.service';
import { AuthGuard } from '../../common/guards/auth.guard';

@ApiTags('reportes')
@ApiBearerAuth()
@UseGuards(AuthGuard)
@Controller('reportes')
export class ReportesController {
  constructor(private readonly reportesService: ReportesService) {}

  @Get('general')
  @ApiOperation({ summary: 'Dashboard general de métricas y KPIs' })
  @ApiQuery({ name: 'desde', required: false, type: String })
  @ApiQuery({ name: 'hasta', required: false, type: String })
  obtenerGeneral(@Query('desde') desde?: string, @Query('hasta') hasta?: string) {
    return this.reportesService.obtenerGeneral(desde, hasta);
  }

  @Get('ventas-por-periodo')
  @ApiOperation({ summary: 'Resumen de ventas agrupadas por período' })
  @ApiQuery({ name: 'agrupacion', required: false, enum: ['dia', 'semana', 'mes'] })
  ventasPorPeriodo(@Query('agrupacion') agrupacion = 'mes') {
    return this.reportesService.ventasPorPeriodo(agrupacion);
  }

  @Get('productos-mas-vendidos')
  @ApiOperation({ summary: 'Ranking de productos más vendidos' })
  productosMasVendidos() { return this.reportesService.productosMasVendidos(); }

  @Get('stock-bajo')
  @ApiOperation({ summary: 'Productos con stock bajo el mínimo' })
  stockBajo() { return this.reportesService.stockBajo(); }
}
