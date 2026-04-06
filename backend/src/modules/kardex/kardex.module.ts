import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { KardexController } from './kardex.controller';
import { KardexService } from './kardex.service';
import { SupabaseConfig } from '../../config/supabase.config';

@Module({
  imports: [ConfigModule],
  controllers: [KardexController],
  providers: [KardexService, SupabaseConfig],
  exports: [KardexService],
})
export class KardexModule {}
