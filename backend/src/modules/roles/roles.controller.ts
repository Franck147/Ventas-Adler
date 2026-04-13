import { Controller, Get, Post, Put, Delete, Body, Param, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { RolesService } from './roles.service';
import { AuthGuard } from '../../common/guards/auth.guard';

@ApiTags('roles')
@ApiBearerAuth()
@UseGuards(AuthGuard)
@Controller('roles')
export class RolesController {
  constructor(private readonly rolesService: RolesService) {}

  @Get()
  @ApiOperation({ summary: 'Listar todos los roles' })
  obtenerTodos() { return this.rolesService.obtenerTodos(); }

  @Get(':id/permisos')
  @ApiOperation({ summary: 'Obtener permisos de un rol' })
  obtenerPermisos(@Param('id') id: string) { return this.rolesService.obtenerPermisos(id); }

  @Post()
  @ApiOperation({ summary: 'Crear nuevo rol' })
  crear(@Body() dto: any) { return this.rolesService.crear(dto); }

  @Put(':id/permisos')
  @ApiOperation({ summary: 'Actualizar permisos de un rol' })
  actualizarPermisos(@Param('id') id: string, @Body() dto: any) {
    return this.rolesService.actualizarPermisos(id, dto);
  }

  // === NUEVO ENDPOINT DELETE ===
  @Delete(':id')
  @ApiOperation({ summary: 'Eliminar un rol' })
  eliminar(@Param('id') id: string) {
    return this.rolesService.eliminar(id);
  }
}