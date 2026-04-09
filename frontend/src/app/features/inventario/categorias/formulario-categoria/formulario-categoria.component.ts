import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatIconModule } from '@angular/material/icon';
import { catchError, EMPTY } from 'rxjs';
import { CategoriasService } from '../../../../core/services/categorias.service';

/** Formulario para crear y editar categorías */
@Component({
  selector: 'app-formulario-categoria',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterLink,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatSnackBarModule,
    MatIconModule,
  ],
  templateUrl: './formulario-categoria.component.html',
  styleUrl: './formulario-categoria.component.scss',
})
export class FormularioCategoriaComponent {
  formulario: FormGroup;

  guardando = false;

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private snackBar: MatSnackBar,
    private categoriasService: CategoriasService,
  ) {
    this.formulario = this.fb.group({
      nombre: ['', [Validators.required, Validators.minLength(2)]],
      descripcion: [''],
    });
  }

  guardar(): void {
    if (this.formulario.invalid) {
      this.formulario.markAllAsTouched();
      this.snackBar.open('Completa los campos requeridos', 'OK', {
        duration: 3000,
        panelClass: 'snack-error',
      });
      return;
    }

    this.guardando = true;
    this.categoriasService
      .crear(this.formulario.value)
      .pipe(
        catchError((err) => {
          const mensaje = err?.error?.message ?? 'Error al guardar la categoría';
          this.snackBar.open(mensaje, 'Cerrar', {
            duration: 4000,
            panelClass: 'snack-error',
          });
          this.guardando = false;
          return EMPTY;
        }),
      )
      .subscribe(() => {
        this.snackBar.open('Categoría guardada', 'Cerrar', { duration: 3000 });
        this.router.navigate(['/dashboard/inventario/categorias']);
      });
  }
}
