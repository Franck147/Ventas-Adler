import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

/**
 * Servicio de configuración de Supabase.
 * Provee instancias del cliente para uso en toda la aplicación.
 */
@Injectable()
export class SupabaseConfig {
  private clientePublico: SupabaseClient;
  private clienteAdmin: SupabaseClient;

  constructor(private configService: ConfigService) {
    const url = this.configService.get<string>('SUPABASE_URL');
    const claveAnonima = this.configService.get<string>('SUPABASE_ANON_KEY');
    const claveServicio = this.configService.get<string>('SUPABASE_SERVICE_ROLE_KEY');

    // Cliente público (usa RLS - Row Level Security)
    this.clientePublico = createClient(url, claveAnonima);

    // Cliente administrador (bypasa RLS, solo para operaciones del servidor)
    this.clienteAdmin = createClient(url, claveServicio, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    });
  }

  /** Retorna el cliente público de Supabase */
  obtenerCliente(): SupabaseClient {
    return this.clientePublico;
  }

  /** Retorna el cliente administrador de Supabase */
  obtenerClienteAdmin(): SupabaseClient {
    return this.clienteAdmin;
  }
}
