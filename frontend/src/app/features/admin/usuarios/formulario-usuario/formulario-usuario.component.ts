import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink, ActivatedRoute } from '@angular/router';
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
  esEdicion = false;
  usuarioId: string | null = null;

  readonly roles = signal<Rol[]>([]);

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private route: ActivatedRoute,
    private snackBar: MatSnackBar,
    private usuariosService: UsuariosService,
    private rolesService: RolesService,
  ) {
    // Usamos FormBuilder con valores por defecto para evitar nulos si es necesario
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
    const id = this.route.snapshot.params['id'];
    if (id) {
      this.esEdicion = true;
      this.usuarioId = id;
      this.formulario.get('contrasena')?.clearValidators();
      this.formulario.get('contrasena')?.updateValueAndValidity();
      this.cargarUsuario(id);
    }

    this.rolesService
      .obtenerTodos()
      .pipe(
        catchError(() => {
          return EMPTY;
        }),
      )
      .subscribe((datos) => {
        this.roles.set(datos);
      });
  }

  private cargarUsuario(id: string): void {
    this.usuariosService.obtenerPorId(id).pipe(
      catchError((err) => {
        this.snackBar.open('Error al cargar el usuario: ' + (err?.error?.message || 'Usuario no encontrado'), 'Cerrar', { duration: 4000 });
        this.router.navigate(['/dashboard/admin/usuarios']);
        return EMPTY;
      }),
    ).subscribe((usuario: any) => { // Usamos :any temporalmente si no quieres editar la interfaz Usuario
      this.formulario.patchValue({
        nombre: usuario.nombre,
        correo: usuario.correo,
        rolId: usuario.rol_id,
        telefono: usuario.telefono, // <--- Aquí daba error
        tipo: usuario.tipo,
      });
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
    
    // Obtenemos los valores asegurándonos de que no sean nulos para el DTO
    const valores = this.formulario.getRawValue();
    const { nombre, correo, contrasena, rolId, telefono, tipo } = valores;

    if (this.esEdicion) {
      const dto = { nombre, correo, rol_id: rolId, telefono, tipo };
      this.usuariosService.actualizar(this.usuarioId!, dto).pipe(
        catchError((err) => {
          const mensaje = err?.error?.message ?? 'Error al actualizar el usuario';
          this.snackBar.open(mensaje, 'Cerrar', {
            duration: 4000,
            panelClass: 'snack-error',
          });
          this.guardando = false;
          return EMPTY;
        }),
      ).subscribe(() => {
        this.snackBar.open('Usuario actualizado exitosamente', 'Cerrar', { duration: 4000 });
        this.router.navigate(['/dashboard/admin/usuarios']);
      });
    } else {
      // Forzamos el tipado a NuevoUsuarioDto para que acepte los valores del formulario
      const dto: NuevoUsuarioDto = { 
        nombre, 
        correo, 
        contrasena, 
        rol_id: rolId, 
        telefono, 
        tipo 
      };
      
      this.usuariosService.crear(dto).pipe(
        catchError((err) => {
          const mensaje = err?.error?.message ?? 'Error al guardar el usuario';
          this.snackBar.open(mensaje, 'Cerrar', {
            duration: 4000,
            panelClass: 'snack-error',
          });
          this.guardando = false;
          return EMPTY;
        }),
      ).subscribe(() => {
        this.snackBar.open('Usuario creado exitosamente', 'Cerrar', { duration: 4000 });
        this.router.navigate(['/dashboard/admin/usuarios']);
      });
    }
  }
}