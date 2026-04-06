import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { RolesController } from './roles.controller';
import { RolesService } from './roles.service';
import { SupabaseConfig } from '../../config/supabase.config';

@Module({
  imports: [ConfigModule],
  controllers: [RolesController],
  providers: [RolesService, SupabaseConfig],
  exports: [RolesService],
})
export class RolesModule {}
