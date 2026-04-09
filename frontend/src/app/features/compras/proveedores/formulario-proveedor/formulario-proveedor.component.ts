import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { catchError, EMPTY } from 'rxjs';
import { ProveedoresService } from '../../../../core/services/proveedores.service';

/** Formulario para registrar/editar un proveedor */
@Component({
  selector: 'app-formulario-proveedor',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterLink,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatSnackBarModule,
  ],
  templateUrl: './formulario-proveedor.component.html',
  styleUrl: './formulario-proveedor.component.scss',
})
export class FormularioProveedorComponent {
  formulario: FormGroup;

  guardando = false;

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private snackBar: MatSnackBar,
    private proveedoresService: ProveedoresService,
  ) {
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
    if (this.formulario.invalid) {
      this.formulario.markAllAsTouched();
      this.snackBar.open('Completa los campos requeridos', 'OK', {
        duration: 3000,
        panelClass: 'snack-error',
      });
      return;
    }

    this.guardando = true;
    this.proveedoresService
      .crear(this.formulario.value)
      .pipe(
        catchError((err) => {
          const mensaje = err?.error?.message ?? 'Error al guardar el proveedor';
          this.snackBar.open(mensaje, 'Cerrar', {
            duration: 4000,
            panelClass: 'snack-error',
          });
          this.guardando = false;
          return EMPTY;
        }),
      )
      .subscribe(() => {
        this.snackBar.open('Proveedor guardado correctamente', 'Cerrar', {
          duration: 3000,
        });
        this.router.navigate(['/dashboard/compras/proveedores']);
      });
  }
}
