import { Component, signal } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="login-wrapper">
      <div class="login-ilustracion">
        <div class="login-ilustracion__contenido">
          <div class="login-logo">
            <span class="material-icons-round">storefront</span>
          </div>
          <h2>Sistema de Ventas</h2>
          <p>Gestiona tu inventario, compras y ventas desde un solo lugar.</p>
        </div>
      </div>

      <div class="login-formulario">
        <div class="login-formulario__caja">
          <div class="login-formulario__encabezado">
            <h1>Bienvenido</h1>
            <p>Ingresa tus credenciales para continuar</p>
          </div>

          <form [formGroup]="formulario" (ngSubmit)="iniciarSesion()">
            <div class="campo-form">
              <label for="correo">Correo electrónico</label>
              <input
                id="correo"
                type="email"
                formControlName="correo"
                placeholder="usuario@empresa.com"
                autocomplete="email"
              />
              @if (formulario.get('correo')?.invalid && formulario.get('correo')?.touched) {
                <span class="error-mensaje">Ingresa un correo válido</span>
              }
            </div>

            <div class="campo-form">
              <label for="contrasena">Contraseña</label>
              <div class="input-contrasena">
                <input
                  id="contrasena"
                  [type]="mostrarContrasena() ? 'text' : 'password'"
                  formControlName="contrasena"
                  placeholder="Tu contraseña"
                  autocomplete="current-password"
                />
                <button type="button" class="btn-ojo" (click)="toggleContrasena()">
                  <span class="material-icons-round">
                    {{ mostrarContrasena() ? 'visibility_off' : 'visibility' }}
                  </span>
                </button>
              </div>
              @if (formulario.get('contrasena')?.invalid && formulario.get('contrasena')?.touched) {
                <span class="error-mensaje">La contraseña es requerida</span>
              }
            </div>

            @if (errorMensaje()) {
              <div class="alerta-error">
                <span class="material-icons-round">error_outline</span>
                {{ errorMensaje() }}
              </div>
            }

            <button
              type="submit"
              class="btn btn--primario btn--lg w-full"
              [disabled]="formulario.invalid || cargando()"
            >
              @if (cargando()) {
                <span class="spinner"></span> Iniciando sesión...
              } @else {
                <span class="material-icons-round">login</span> Iniciar Sesión
              }
            </button>
          </form>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .login-wrapper {
      display: flex;
      height: 100vh;
      overflow: hidden;
    }

    .login-ilustracion {
      flex: 1;
      background: linear-gradient(135deg, #0f172a 0%, #1e1b4b 50%, #312e81 100%);
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 3rem;

      @media (max-width: 768px) { display: none; }

      &__contenido {
        text-align: center;
        color: white;
        max-width: 360px;
      }

      h2 { font-size: 2rem; font-weight: 700; margin: 1.5rem 0 1rem; }
      p { color: rgba(255,255,255,0.7); font-size: 1.05rem; line-height: 1.7; }
    }

    .login-logo {
      width: 80px; height: 80px;
      background: rgba(255,255,255,0.1);
      border-radius: 20px;
      display: flex; align-items: center; justify-content: center;
      margin: 0 auto;
      backdrop-filter: blur(10px);
      border: 1px solid rgba(255,255,255,0.15);
      .material-icons-round { font-size: 40px; color: #a5b4fc; }
    }

    .login-formulario {
      width: 480px;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 2rem;
      background: var(--fondo-app);

      @media (max-width: 768px) { width: 100%; }

      &__caja {
        width: 100%;
        max-width: 380px;
        background: white;
        border-radius: var(--borde-radio-lg);
        padding: 2.5rem;
        box-shadow: var(--sombra-xl);
        border: 1px solid var(--borde-color);
      }

      &__encabezado {
        margin-bottom: 2rem;
        h1 { font-size: 1.75rem; font-weight: 700; color: var(--texto-primario); margin-bottom: 0.375rem; }
        p { color: var(--texto-secundario); font-size: var(--fuente-tamano-sm); }
      }
    }

    .input-contrasena {
      position: relative;
      input { padding-right: 3rem; }
    }

    .btn-ojo {
      position: absolute; right: 0.75rem; top: 50%;
      transform: translateY(-50%);
      background: none; border: none; cursor: pointer;
      color: var(--texto-terciario); padding: 0.25rem;
      display: flex; align-items: center;
      &:hover { color: var(--texto-primario); }
      .material-icons-round { font-size: 20px; }
    }

    .alerta-error {
      display: flex; align-items: center; gap: 0.5rem;
      padding: 0.75rem 1rem;
      background: var(--color-peligro-bg);
      color: var(--color-peligro);
      border-radius: var(--borde-radio);
      font-size: var(--fuente-tamano-sm);
      margin-bottom: 1.25rem;
      .material-icons-round { font-size: 18px; }
    }

    .spinner {
      width: 16px; height: 16px;
      border: 2px solid rgba(255,255,255,0.3);
      border-top-color: white;
      border-radius: 50%;
      animation: girar 0.7s linear infinite;
      display: inline-block;
    }

    @keyframes girar { to { transform: rotate(360deg); } }
  `]
})
export class LoginComponent {
  formulario: FormGroup;
  cargando = signal(false);
  errorMensaje = signal('');
  mostrarContrasena = signal(false);

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router,
  ) {
    this.formulario = this.fb.group({
      correo: ['', [Validators.required, Validators.email]],
      contrasena: ['', Validators.required],
    });
  }

  toggleContrasena(): void {
    this.mostrarContrasena.update((v) => !v);
  }

  iniciarSesion(): void {
    if (this.formulario.invalid) return;
    this.cargando.set(true);
    this.errorMensaje.set('');

    const { correo, contrasena } = this.formulario.value;
    this.authService.iniciarSesion(correo, contrasena).subscribe({
      next: () => this.router.navigate(['/dashboard']),
      error: () => {
        this.errorMensaje.set('Correo o contraseña incorrectos');
        this.cargando.set(false);
      },
    });
  }
}
