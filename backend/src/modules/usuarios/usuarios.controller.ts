import { Controller, Get, Post, Put, Delete, Body, Param, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { UsuariosService } from './usuarios.service';
import { AuthGuard } from '../../common/guards/auth.guard';

@ApiTags('usuarios')
@ApiBearerAuth()
@UseGuards(AuthGuard)
@Controller('usuarios')
export class UsuariosController {
  constructor(private readonly usuariosService: UsuariosService) {}

  @Get()
  @ApiOperation({ summary: 'Listar usuarios y clientes del sistema' })
  obtenerTodos() { return this.usuariosService.obtenerTodos(); }

  @Get(':id')
  @ApiOperation({ summary: 'Obtener usuario por ID' })
  obtenerPorId(@Param('id') id: string) { return this.usuariosService.obtenerPorId(id); }

  @Post()
  @ApiOperation({ summary: 'Crear nuevo usuario' })
  crear(@Body() dto: any) { return this.usuariosService.crear(dto); }

  @Put(':id')
  @ApiOperation({ summary: 'Actualizar usuario' })
  actualizar(@Param('id') id: string, @Body() dto: any) {
    return this.usuariosService.actualizar(id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Desactivar usuario' })
  eliminar(@Param('id') id: string) { return this.usuariosService.eliminar(id); }
}
