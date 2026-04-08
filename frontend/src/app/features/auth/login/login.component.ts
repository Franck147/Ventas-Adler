import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
  ],
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss',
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
