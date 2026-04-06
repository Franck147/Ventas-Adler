import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

/** Formulario para registrar/editar un proveedor */
@Component({
  selector: 'app-formulario-proveedor',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  template: `
    <div class="pagina-encabezado">
      <div class="pagina-encabezado__info">
        <h1>Nuevo Proveedor</h1>
        <p>Registra un nuevo proveedor en el sistema</p>
      </div>
      <div class="pagina-encabezado__acciones">
        <a routerLink="/dashboard/compras/proveedores" class="btn btn--fantasma">
          <span class="material-icons-round">arrow_back</span> Volver
        </a>
      </div>
    </div>
    <div style="max-width: 700px;">
      <div class="tarjeta">
        <form [formGroup]="formulario" (ngSubmit)="guardar()">
          <div class="tarjeta__encabezado">
            <h3 class="tarjeta__titulo">Datos del Proveedor</h3>
          </div>
          <div class="grid-form">
            <div class="campo-form">
              <label>Nombre / Razón Social *</label>
              <input type="text" formControlName="nombre" placeholder="Ej: TechWorld SAC" />
            </div>
            <div class="campo-form">
              <label>RUC</label>
              <input type="text" formControlName="ruc" placeholder="20123456789" maxlength="11" />
            </div>
            <div class="campo-form">
              <label>Persona de Contacto</label>
              <input type="text" formControlName="contacto" placeholder="Nombre del contacto" />
            </div>
            <div class="campo-form">
              <label>Teléfono</label>
              <input type="tel" formControlName="telefono" placeholder="987 654 321" />
            </div>
            <div class="campo-form">
              <label>Correo electrónico</label>
              <input type="email" formControlName="correo" placeholder="ventas@proveedor.com" />
            </div>
            <div class="campo-form">
              <label>Dirección</label>
              <input type="text" formControlName="direccion" placeholder="Av. Ejemplo 123" />
            </div>
          </div>
          <div class="campo-form">
            <label>Notas adicionales</label>
            <textarea formControlName="notas" placeholder="Condiciones de pago, plazos de entrega..."></textarea>
          </div>
          <div class="d-flex gap-1">
            <button type="submit" class="btn btn--primario" [disabled]="formulario.invalid">
              <span class="material-icons-round">save</span> Guardar Proveedor
            </button>
            <a routerLink="/dashboard/compras/proveedores" class="btn btn--secundario">Cancelar</a>
          </div>
        </form>
      </div>
    </div>
  `,
})
export class FormularioProveedorComponent {
  formulario: FormGroup;

  constructor(private fb: FormBuilder, private router: Router) {
    this.formulario = this.fb.group({
      nombre: ['', Validators.required],
      ruc: ['', [Validators.minLength(11), Validators.maxLength(11)]],
      contacto: [''],
      telefono: [''],
      correo: ['', Validators.email],
      direccion: [''],
      notas: [''],
    });
  }

  guardar(): void {
    if (this.formulario.valid) {
      this.router.navigate(['/dashboard/compras/proveedores']);
    }
  }
}
