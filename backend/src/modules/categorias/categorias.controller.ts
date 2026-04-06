import { Controller, Get, Post, Put, Delete, Body, Param, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { CategoriasService } from './categorias.service';
import { AuthGuard } from '../../common/guards/auth.guard';
import { IsString, MinLength, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

class CrearCategoriaDto {
  @ApiProperty({ example: 'Electrónica' })
  @IsString() @MinLength(2)
  nombre: string;

  @ApiProperty({ required: false })
  @IsOptional() @IsString()
  descripcion?: string;
}

@ApiTags('categorias')
@ApiBearerAuth()
@UseGuards(AuthGuard)
@Controller('categorias')
export class CategoriasController {
  constructor(private readonly categoriasService: CategoriasService) {}

  @Get()
  @ApiOperation({ summary: 'Listar todas las categorías' })
  obtenerTodas() { return this.categoriasService.obtenerTodas(); }

  @Get(':id')
  @ApiOperation({ summary: 'Obtener categoría por ID' })
  obtenerPorId(@Param('id') id: string) { return this.categoriasService.obtenerPorId(id); }

  @Post()
  @ApiOperation({ summary: 'Crear nueva categoría' })
  crear(@Body() dto: CrearCategoriaDto) { return this.categoriasService.crear(dto); }

  @Put(':id')
  @ApiOperation({ summary: 'Actualizar categoría' })
  actualizar(@Param('id') id: string, @Body() dto: Partial<CrearCategoriaDto>) {
    return this.categoriasService.actualizar(id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Eliminar categoría' })
  eliminar(@Param('id') id: string) { return this.categoriasService.eliminar(id); }
}
