import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ComprasController } from './compras.controller';
import { ComprasService } from './compras.service';
import { SupabaseConfig } from '../../config/supabase.config';
import { KardexService } from '../kardex/kardex.service';

@Module({
  imports: [ConfigModule],
  controllers: [ComprasController],
  providers: [ComprasService, KardexService, SupabaseConfig],
  exports: [ComprasService],
})
export class ComprasModule {}
