import { Controller, Get, Post, Put, Delete, Body, Param, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { PermissionRequestsService } from './permission-requests.service';
import { CrearPermissionRequestDto } from './dto/crear-permission-request.dto';
import { AuthGuard } from '../../common/guards/auth.guard';

@ApiTags('permission-requests')
@ApiBearerAuth()
@UseGuards(AuthGuard)
@Controller('permission-requests')
export class PermissionRequestsController {
  constructor(private readonly permissionRequestsService: PermissionRequestsService) {}

  @Get()
  @ApiOperation({ summary: 'Obtener todas las solicitudes de permisos' })
  @ApiQuery({ name: 'pagina', required: false, type: Number })
  @ApiQuery({ name: 'limite', required: false, type: Number })
  obtenerTodos(
    @Query('pagina') pagina = 1,
    @Query('limite') limite = 10,
  ) {
    return this.permissionRequestsService.obtenerTodos(+pagina, +limite);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtener una solicitud de permiso por ID' })
  obtenerPorId(@Param('id') id: string) {
    return this.permissionRequestsService.obtenerPorId(id);
  }

  @Post()
  @ApiOperation({ summary: 'Crear una nueva solicitud de permiso' })
  crear(@Body() dto: CrearPermissionRequestDto) {
    return this.permissionRequestsService.crearSolicitud(dto);
  }

  @Put(':id/estado')
  @ApiOperation({ summary: 'Actualizar el estado de una solicitud' })
  actualizarEstado(
    @Param('id') id: string,
    @Body() { estado }: { estado: string },
  ) {
    return this.permissionRequestsService.actualizarEstado(id, estado);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Eliminar una solicitud de permiso' })
  eliminar(@Param('id') id: string) {
    return this.permissionRequestsService.eliminar(id);
  }
}
