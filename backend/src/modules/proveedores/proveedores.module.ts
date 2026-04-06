import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ProveedoresController } from './proveedores.controller';
import { ProveedoresService } from './proveedores.service';
import { SupabaseConfig } from '../../config/supabase.config';

@Module({
  imports: [ConfigModule],
  controllers: [ProveedoresController],
  providers: [ProveedoresService, SupabaseConfig],
  exports: [ProveedoresService],
})
export class ProveedoresModule {}
