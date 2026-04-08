import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { AppModule } from './app.module';
import { RespuestaInterceptor } from './common/interceptors/respuesta.interceptor';

async function iniciarServidor() {
  const app = await NestFactory.create(AppModule);

  // Prefijo global de la API
  app.setGlobalPrefix('api/v1');

  // Validación global de DTOs
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  // Interceptor global para formato de respuesta consistente
  app.useGlobalInterceptors(new RespuestaInterceptor());

  // Configuración de CORS para el frontend Angular
  app.enableCors({
    origin: process.env.FRONTEND_URL || 'http://localhost:4200',
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true,
  });

  // Configuración de Swagger (documentación de la API)
  const configuracionSwagger = new DocumentBuilder()
    .setTitle('Sistema de Ventas - API')
    .setDescription('Documentación de la API del Sistema de Ventas e Inventario')
    .setVersion('1.0')
    .addBearerAuth()
    .addTag('autenticacion', 'Endpoints de autenticación')
    .addTag('productos', 'Gestión de productos')
    .addTag('categorias', 'Gestión de categorías')
    .addTag('kardex', 'Control de inventario Kardex')
    .addTag('proveedores', 'Gestión de proveedores')
    .addTag('compras', 'Gestión de compras')
    .addTag('ventas', 'Gestión de ventas')
    .addTag('usuarios', 'Gestión de usuarios')
    .addTag('roles', 'Gestión de roles y permisos')
    .addTag('reportes', 'Reportes y estadísticas')
    .build();

  const documento = SwaggerModule.createDocument(app, configuracionSwagger);
  SwaggerModule.setup('api/docs', app, documento);

  const puerto = process.env.PORT || 3000;
  await app.listen(puerto);

  console.log(`🚀 Servidor corriendo en: http://localhost:${puerto}`);
  console.log(`📚 Documentación API: http://localhost:${puerto}/api/docs`);
}

iniciarServidor();
