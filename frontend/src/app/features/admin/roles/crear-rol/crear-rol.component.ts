import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { RolesService } from '../../../../core/services/roles.service';
import { catchError, EMPTY } from 'rxjs';

@Component({
  selector: 'app-crear-rol',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatSnackBarModule,
  ],
  templateUrl: './crear-rol.component.html', // Asegúrate de que apunte a SU html
  styleUrl: './crear-rol.component.scss'
})
export class CrearRolComponent {
  formulario: FormGroup;
  guardando = signal(false);

  constructor(
    private fb: FormBuilder,
    private rolesService: RolesService,
    private router: Router,
    private snackBar: MatSnackBar
  ) {
    this.formulario = this.fb.group({
      nombre: ['', [Validators.required, Validators.minLength(3)]],
      descripcion: ['']
    });
  }

  guardar() {
    if (this.formulario.invalid) return;

    this.guardando.set(true);
    this.rolesService.crear(this.formulario.value).pipe(
      catchError((err) => {
        this.snackBar.open(err?.error?.message || 'Error al crear rol', 'Cerrar', { duration: 4000 });
        this.guardando.set(false);
        return EMPTY;
      })
    ).subscribe(() => {
      this.snackBar.open('✅ Rol creado correctamente', 'Cerrar', { duration: 3000 });
      this.router.navigate(['/dashboard/admin/roles']);
    });
  }

  cancelar() {
    this.router.navigate(['/dashboard/admin/roles']);
  }
}