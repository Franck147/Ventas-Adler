import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ReportesController } from './reportes.controller';
import { ReportesService } from './reportes.service';
import { SupabaseConfig } from '../../config/supabase.config';

@Module({
  imports: [ConfigModule],
  controllers: [ReportesController],
  providers: [ReportesService, SupabaseConfig],
})
export class ReportesModule {}
