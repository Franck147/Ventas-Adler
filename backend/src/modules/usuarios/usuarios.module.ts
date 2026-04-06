import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { UsuariosController } from './usuarios.controller';
import { UsuariosService } from './usuarios.service';
import { SupabaseConfig } from '../../config/supabase.config';

@Module({
  imports: [ConfigModule],
  controllers: [UsuariosController],
  providers: [UsuariosService, SupabaseConfig],
  exports: [UsuariosService],
})
export class UsuariosModule {}
