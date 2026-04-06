import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

/** Formulario para crear y editar usuarios */
@Component({
  selector: 'app-formulario-usuario',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  template: `
    <div class="pagina-encabezado">
      <div class="pagina-encabezado__info">
        <h1>Nuevo Usuario</h1>
        <p>Registra un nuevo usuario o cliente en el sistema</p>
      </div>
      <div class="pagina-encabezado__acciones">
        <a routerLink="/dashboard/admin/usuarios" class="btn btn--fantasma">
          <span class="material-icons-round">arrow_back</span> Volver
        </a>
      </div>
    </div>
    <div style="max-width: 700px;">
      <div class="tarjeta">
        <form [formGroup]="formulario" (ngSubmit)="guardar()">
          <div class="tarjeta__encabezado">
            <h3 class="tarjeta__titulo">Información del Usuario</h3>
          </div>
          <div class="grid-form">
            <div class="campo-form">
              <label>Nombre completo *</label>
              <input type="text" formControlName="nombre" placeholder="Juan Pérez" />
            </div>
            <div class="campo-form">
              <label>Correo electrónico *</label>
              <input type="email" formControlName="correo" placeholder="usuario@empresa.com" />
            </div>
            <div class="campo-form">
              <label>Contraseña *</label>
              <input type="password" formControlName="contrasena" placeholder="Mínimo 6 caracteres" />
            </div>
            <div class="campo-form">
              <label>Rol del sistema</label>
              <select formControlName="rolId">
                <option value="">Seleccionar rol</option>
                <option value="1">Administrador</option>
                <option value="2">Vendedor</option>
                <option value="3">Almacenero</option>
                <option value="4">Cliente</option>
              </select>
            </div>
            <div class="campo-form">
              <label>Teléfono</label>
              <input type="tel" formControlName="telefono" placeholder="987 654 321" />
            </div>
            <div class="campo-form">
              <label>Tipo</label>
              <select formControlName="tipo">
                <option value="usuario">Usuario del sistema</option>
                <option value="cliente">Cliente</option>
              </select>
            </div>
          </div>
          <div class="d-flex gap-1">
            <button type="submit" class="btn btn--primario" [disabled]="formulario.invalid">
              <span class="material-icons-round">save</span> Guardar Usuario
            </button>
            <a routerLink="/dashboard/admin/usuarios" class="btn btn--secundario">Cancelar</a>
          </div>
        </form>
      </div>
    </div>
  `,
})
export class FormularioUsuarioComponent {
  formulario: FormGroup;

  constructor(private fb: FormBuilder, private router: Router) {
    this.formulario = this.fb.group({
      nombre: ['', Validators.required],
      correo: ['', [Validators.required, Validators.email]],
      contrasena: ['', [Validators.required, Validators.minLength(6)]],
      rolId: [''],
      telefono: [''],
      tipo: ['usuario'],
    });
  }

  guardar(): void {
    if (this.formulario.valid) {
      this.router.navigate(['/dashboard/admin/usuarios']);
    }
  }
}
