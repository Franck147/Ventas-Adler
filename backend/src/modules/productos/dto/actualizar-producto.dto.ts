import { PartialType } from '@nestjs/swagger';
import { CrearProductoDto } from './crear-producto.dto';

/** DTO para actualizar un producto - todos los campos son opcionales */
export class ActualizarProductoDto extends PartialType(CrearProductoDto) {}
