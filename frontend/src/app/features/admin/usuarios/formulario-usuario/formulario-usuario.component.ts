import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatOptionModule } from '@angular/material/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { catchError, EMPTY } from 'rxjs';
import { UsuariosService, NuevoUsuarioDto } from '../../../../core/services/usuarios.service';
import { RolesService, Rol } from '../../../../core/services/roles.service';

/** Formulario para crear y editar usuarios */
@Component({
  selector: 'app-formulario-usuario',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterLink,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatOptionModule,
    MatButtonModule,
    MatIconModule,
    MatSnackBarModule,
  ],
  templateUrl: './formulario-usuario.component.html',
  styleUrl: './formulario-usuario.component.scss',
})
export class FormularioUsuarioComponent implements OnInit {
  formulario: FormGroup;

  guardando = false;

  readonly roles = signal<Rol[]>([]);

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private snackBar: MatSnackBar,
    private usuariosService: UsuariosService,
    private rolesService: RolesService,
  ) {
    this.formulario = this.fb.group({
      nombre: ['', Validators.required],
      correo: ['', [Validators.required, Validators.email]],
      contrasena: ['', [Validators.required, Validators.minLength(6)]],
      rolId: [''],
      telefono: [''],
      tipo: ['usuario'],
    });
  }

  ngOnInit(): void {
    this.rolesService
      .obtenerTodos()
      .pipe(
        catchError(() => {
          // Roles are optional; silently ignore load errors
          return EMPTY;
        }),
      )
      .subscribe((datos) => {
        this.roles.set(datos);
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
    const { nombre, correo, contrasena, rolId, telefono, tipo } = this.formulario.value;
    const dto: NuevoUsuarioDto = { nombre, correo, contrasena, rol_id: rolId, telefono, tipo };

    this.usuariosService
      .crear(dto)
      .pipe(
        catchError((err) => {
          const mensaje = err?.error?.message ?? 'Error al guardar el usuario';
          this.snackBar.open(mensaje, 'Cerrar', {
            duration: 4000,
            panelClass: 'snack-error',
          });
          this.guardando = false;
          return EMPTY;
        }),
      )
      .subscribe(() => {
        this.snackBar.open('Usuario guardado exitosamente', 'Cerrar', { duration: 3000 });
        this.router.navigate(['/dashboard/admin/usuarios']);
      });
  }
}
