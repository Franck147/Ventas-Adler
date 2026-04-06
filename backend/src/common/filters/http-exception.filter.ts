import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Request, Response } from 'express';

/**
 * Filtro global para capturar y formatear excepciones HTTP.
 * Retorna respuestas de error consistentes en toda la API.
 */
@Catch(HttpException)
export class FiltroExcepcionHttp implements ExceptionFilter {
  private readonly logger = new Logger(FiltroExcepcionHttp.name);

  catch(excepcion: HttpException, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const respuesta = ctx.getResponse<Response>();
    const solicitud = ctx.getRequest<Request>();
    const estado = excepcion.getStatus
      ? excepcion.getStatus()
      : HttpStatus.INTERNAL_SERVER_ERROR;

    const cuerpoExcepcion = excepcion.getResponse();
    const mensajeError =
      typeof cuerpoExcepcion === 'string'
        ? cuerpoExcepcion
        : (cuerpoExcepcion as any).message;

    this.logger.error(
      `[${solicitud.method}] ${solicitud.url} - ${estado}: ${JSON.stringify(mensajeError)}`,
    );

    respuesta.status(estado).json({
      exitoso: false,
      codigo: estado,
      mensaje: mensajeError,
      ruta: solicitud.url,
      timestamp: new Date().toISOString(),
    });
  }
}
