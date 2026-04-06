import { IsString, IsNumber, IsOptional, IsUUID, Min, MinLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CrearProductoDto {
  @ApiProperty({ example: 'Laptop HP 15"', description: 'Nombre del producto' })
  @IsString()
  @MinLength(2)
  nombre: string;

  @ApiProperty({ example: 'Laptop para uso personal y profesional', required: false })
  @IsOptional()
  @IsString()
  descripcion?: string;

  @ApiProperty({ example: 'LAP-001', description: 'Código único del producto' })
  @IsString()
  codigo: string;

  @ApiProperty({ example: 850.00, description: 'Precio de compra' })
  @IsNumber()
  @Min(0)
  precio_compra: number;

  @ApiProperty({ example: 1200.00, description: 'Precio de venta' })
  @IsNumber()
  @Min(0)
  precio_venta: number;

  @ApiProperty({ example: 10, description: 'Stock inicial' })
  @IsNumber()
  @Min(0)
  stock: number;

  @ApiProperty({ example: 5, description: 'Stock mínimo para alerta' })
  @IsOptional()
  @IsNumber()
  @Min(0)
  stock_minimo?: number;

  @ApiProperty({ example: 'uuid-categoria', description: 'ID de la categoría' })
  @IsOptional()
  @IsUUID()
  categoria_id?: string;

  @ApiProperty({ example: 'unidad', description: 'Unidad de medida' })
  @IsOptional()
  @IsString()
  unidad_medida?: string;
}
