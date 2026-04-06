import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

/** Formulario para crear y editar categorías */
@Component({
  selector: 'app-formulario-categoria',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  template: `
    <div class="pagina-encabezado">
      <div class="pagina-encabezado__info">
        <h1>Nueva Categoría</h1>
        <p>Crea una nueva categoría para organizar los productos</p>
      </div>
      <div class="pagina-encabezado__acciones">
        <a routerLink="/dashboard/inventario/categorias" class="btn btn--fantasma">
          <span class="material-icons-round">arrow_back</span> Volver
        </a>
      </div>
    </div>

    <div style="max-width: 560px;">
      <div class="tarjeta">
        <form [formGroup]="formulario" (ngSubmit)="guardar()">
          <div class="campo-form">
            <label>Nombre de la categoría *</label>
            <input type="text" formControlName="nombre" placeholder="Ej: Electrónica" />
            @if (formulario.get('nombre')?.invalid && formulario.get('nombre')?.touched) {
              <span class="error-mensaje">El nombre es requerido</span>
            }
          </div>
          <div class="campo-form">
            <label>Descripción</label>
            <textarea formControlName="descripcion" placeholder="Describe brevemente esta categoría..."></textarea>
          </div>
          <div style="display: flex; gap: 0.75rem; margin-top: 0.5rem;">
            <button type="submit" class="btn btn--primario" [disabled]="formulario.invalid">
              <span class="material-icons-round">save</span> Guardar Categoría
            </button>
            <a routerLink="/dashboard/inventario/categorias" class="btn btn--secundario">Cancelar</a>
          </div>
        </form>
      </div>
    </div>
  `,
})
export class FormularioCategoriaComponent {
  formulario: FormGroup;

  constructor(private fb: FormBuilder, private router: Router) {
    this.formulario = this.fb.group({
      nombre: ['', [Validators.required, Validators.minLength(2)]],
      descripcion: [''],
    });
  }

  guardar(): void {
    if (this.formulario.valid) {
      this.router.navigate(['/dashboard/inventario/categorias']);
    }
  }
}
