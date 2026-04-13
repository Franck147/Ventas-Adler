import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { catchError, EMPTY } from 'rxjs';
import { RolesService } from '../../../../core/services/roles.service';

@Component({
  selector: 'app-lista-roles',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    MatButtonModule,
    MatIconModule,
    MatTooltipModule,
    MatSnackBarModule,
  ],
  templateUrl: './lista-roles.component.html',
  styleUrl: './lista-roles.component.scss',
})
export class ListaRolesComponent implements OnInit {
  // Signal para almacenar la lista de roles
  readonly roles = signal<any[]>([]);
  readonly cargando = signal(false);

  constructor(
    private rolesService: RolesService,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    this.cargarRoles();
  }

  cargarRoles(): void {
    this.cargando.set(true);
    this.rolesService.obtenerTodos().pipe(
      catchError(() => {
        this.snackBar.open('Error al obtener los roles', 'Cerrar', { duration: 3000 });
        this.cargando.set(false);
        return EMPTY;
      })
    ).subscribe((datos) => {
      this.roles.set(datos);
      this.cargando.set(false);
    });
  }

  eliminarRol(id: string): void {
    if (!confirm('¿Estás seguro de que deseas eliminar este rol?')) return;

    this.rolesService.eliminar(id).pipe(
      catchError((err) => {
        // NestJS suele enviar el error en err.error.message
        const mensaje = err?.error?.message ?? 'No se pudo eliminar el rol';
        this.snackBar.open('❌ ' + mensaje, 'Cerrar', { duration: 4000 });
        return EMPTY;
      })
    ).subscribe(() => {
      this.snackBar.open('✅ Rol eliminado exitosamente', 'Cerrar', { duration: 3000 });
      // Actualizamos el signal localmente para que la tarjeta desaparezca
      this.roles.update(lista => lista.filter(r => r.id !== id));
    });
  }
}