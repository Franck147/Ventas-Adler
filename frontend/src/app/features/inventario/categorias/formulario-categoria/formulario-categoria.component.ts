import { Component, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink, ActivatedRoute } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { catchError, EMPTY } from 'rxjs';
import { CategoriasService, Categoria } from '../../../../core/services/categorias.service';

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
    MatProgressSpinnerModule,
  ],
  templateUrl: './formulario-categoria.component.html',
  styleUrl: './formulario-categoria.component.scss',
})
export class FormularioCategoriaComponent implements OnInit {
  formulario: FormGroup;
  guardando = false;
  cargando = signal(false);
  readonly esEdicion = signal(false);
  private categoriaId: string | null = null;
  private categoriaActual: Categoria | null = null;

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private route: ActivatedRoute,
    private snackBar: MatSnackBar,
    private categoriasService: CategoriasService,
  ) {
    this.formulario = this.fb.group({
      nombre: ['', [Validators.required, Validators.minLength(2)]],
      descripcion: [''],
    });
  }

  ngOnInit(): void {
    // Detectar si es edición basado en los parámetros de ruta
    this.route.paramMap.subscribe((params) => {
      const id = params.get('id');
      if (id) {
        this.categoriaId = id;
        this.esEdicion.set(true);
        this.cargarCategoria(id);
      }
    });
  }

  private cargarCategoria(id: string): void {
    this.cargando.set(true);
    this.categoriasService
      .obtenerPorId(id)
      .pipe(
        catchError(() => {
          this.snackBar.open('Error al cargar los datos de la categoría', 'Cerrar', {
            duration: 4000,
            panelClass: 'snack-error',
          });
          this.cargando.set(false);
          this.router.navigate(['/dashboard/inventario/categorias']);
          return EMPTY;
        }),
      )
      .subscribe((categoria) => {
        this.categoriaActual = categoria;
        this.formulario.patchValue({
          nombre: categoria.nombre,
          descripcion: categoria.descripcion ?? '',
        });
        this.cargando.set(false);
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

    if (this.esEdicion() && this.categoriaId) {
      // Actualizar categoría existente
      this.categoriasService
        .actualizar(this.categoriaId, this.formulario.value)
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
          this.snackBar.open('Categoría actualizada', 'Cerrar', { duration: 3000 });
          this.router.navigate(['/dashboard/inventario/categorias']);
        });
    } else {
      // Crear nueva categoría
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

  cancelar(): void {
    this.router.navigate(['/dashboard/inventario/categorias']);
  }
}
