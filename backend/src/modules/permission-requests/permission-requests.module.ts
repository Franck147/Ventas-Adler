import { Module } from '@nestjs/common';
import { PermissionRequestsService } from './permission-requests.service';
import { PermissionRequestsController } from './permission-requests.controller';
import { SupabaseConfig } from '../../config/supabase.config';

@Module({
  providers: [PermissionRequestsService, SupabaseConfig],
  controllers: [PermissionRequestsController],
})
export class PermissionRequestsModule {}
