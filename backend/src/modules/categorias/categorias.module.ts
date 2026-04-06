import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { CategoriasController } from './categorias.controller';
import { CategoriasService } from './categorias.service';
import { SupabaseConfig } from '../../config/supabase.config';

@Module({
  imports: [ConfigModule],
  controllers: [CategoriasController],
  providers: [CategoriasService, SupabaseConfig],
  exports: [CategoriasService],
})
export class CategoriasModule {}
