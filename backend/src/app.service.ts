import { Injectable } from '@nestjs/common';

@Injectable()
export class AppService {
  obtenerEstado(): object {
    return {
      estado: 'activo',
      mensaje: 'Sistema de Ventas - API en línea',
      version: '1.0.0',
      timestamp: new Date().toISOString(),
    };
  }
}
