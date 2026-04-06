import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ProductosController } from './productos.controller';
import { ProductosService } from './productos.service';
import { SupabaseConfig } from '../../config/supabase.config';

@Module({
  imports: [ConfigModule],
  controllers: [ProductosController],
  providers: [ProductosService, SupabaseConfig],
  exports: [ProductosService],
})
export class ProductosModule {}
