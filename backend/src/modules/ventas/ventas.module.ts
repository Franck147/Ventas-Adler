import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { VentasController } from './ventas.controller';
import { VentasService } from './ventas.service';
import { SupabaseConfig } from '../../config/supabase.config';
import { KardexService } from '../kardex/kardex.service';

@Module({
  imports: [ConfigModule],
  controllers: [VentasController],
  providers: [VentasService, KardexService, SupabaseConfig],
  exports: [VentasService],
})
export class VentasModule {}
