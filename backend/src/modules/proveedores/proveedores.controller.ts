import { Controller, Get, Post, Put, Delete, Body, Param, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { ProveedoresService } from './proveedores.service';
import { AuthGuard } from '../../common/guards/auth.guard';

@ApiTags('proveedores')
@ApiBearerAuth()
@UseGuards(AuthGuard)
@Controller('proveedores')
export class ProveedoresController {
  constructor(private readonly proveedoresService: ProveedoresService) {}

  @Get()
  @ApiOperation({ summary: 'Listar todos los proveedores' })
  obtenerTodos() { return this.proveedoresService.obtenerTodos(); }

  @Get(':id')
  @ApiOperation({ summary: 'Obtener proveedor por ID' })
  obtenerPorId(@Param('id') id: string) { return this.proveedoresService.obtenerPorId(id); }

  @Post()
  @ApiOperation({ summary: 'Registrar nuevo proveedor' })
  crear(@Body() dto: any) { return this.proveedoresService.crear(dto); }

  @Put(':id')
  @ApiOperation({ summary: 'Actualizar proveedor' })
  actualizar(@Param('id') id: string, @Body() dto: any) {
    return this.proveedoresService.actualizar(id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Eliminar proveedor' })
  eliminar(@Param('id') id: string) { return this.proveedoresService.eliminar(id); }
}
