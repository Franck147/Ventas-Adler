import { Controller, Get, Post, Put, Delete, Body, Param, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { ProductosService } from './productos.service';
import { CrearProductoDto } from './dto/crear-producto.dto';
import { ActualizarProductoDto } from './dto/actualizar-producto.dto';
import { AuthGuard } from '../../common/guards/auth.guard';

@ApiTags('productos')
@ApiBearerAuth()
@UseGuards(AuthGuard)
@Controller('productos')
export class ProductosController {
  constructor(private readonly productosService: ProductosService) {}

  @Get()
  @ApiOperation({ summary: 'Obtener lista de productos' })
  @ApiQuery({ name: 'pagina', required: false, type: Number })
  @ApiQuery({ name: 'limite', required: false, type: Number })
  @ApiQuery({ name: 'buscar', required: false, type: String })
  async obtenerTodos(
    @Query('pagina') pagina = 1,
    @Query('limite') limite = 10,
    @Query('buscar') buscar?: string,
  ) {
    return this.productosService.obtenerTodos(+pagina, +limite, buscar);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtener un producto por ID' })
  async obtenerPorId(@Param('id') id: string) {
    return this.productosService.obtenerPorId(id);
  }

  @Post()
  @ApiOperation({ summary: 'Crear un nuevo producto' })
  async crear(@Body() crearProductoDto: CrearProductoDto) {
    return this.productosService.crear(crearProductoDto);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Actualizar un producto existente' })
  async actualizar(
    @Param('id') id: string,
    @Body() actualizarProductoDto: ActualizarProductoDto,
  ) {
    return this.productosService.actualizar(id, actualizarProductoDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Eliminar un producto (borrado lógico)' })
  async eliminar(@Param('id') id: string) {
    return this.productosService.eliminar(id);
  }
}
