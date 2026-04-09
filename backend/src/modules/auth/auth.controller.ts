import { Controller, Post, Body, HttpCode, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { AuthService } from './auth.service';
import { IniciarSesionDto } from './dto/iniciar-sesion.dto';
import { RegistrarseDto } from './dto/registrarse.dto';

@ApiTags('autenticacion')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('registrar')
  @ApiOperation({ summary: 'Registrar un nuevo usuario' })
  @ApiResponse({ status: 201, description: 'Usuario registrado exitosamente' })
  async registrar(@Body() registrarseDto: RegistrarseDto) {
    return this.authService.registrar(registrarseDto);
  }

  @Post('iniciar-sesion')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Iniciar sesión en el sistema' })
  @ApiResponse({ status: 200, description: 'Sesión iniciada exitosamente' })
  async iniciarSesion(@Body() iniciarSesionDto: IniciarSesionDto) {
    return this.authService.iniciarSesion(iniciarSesionDto);
  }

  @Post('cerrar-sesion')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Cerrar sesión del sistema' })
  async cerrarSesion() {
    return this.authService.cerrarSesion();
  }

  @Post('refrescar')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Refrescar el token de acceso' })
  async refrescar(@Body() body: { refreshToken: string }) {
    return this.authService.refrescarToken(body.refreshToken);
  }
}
