import { Component, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { catchError, EMPTY } from 'rxjs';
import { UsuariosService } from '../../../../core/services/usuarios.service';

interface UsuarioVista {
  id: string;
  nombre: string;
  correo: string;
  rol: string;
  tipo: 'usuario' | 'cliente';
  estado: 'activo' | 'inactivo';
  ultimoAcceso: string;
}

/** Listado unificado de usuarios y clientes con tabs */
@Component({
  selector: 'app-lista-usuarios',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    MatTableModule,
    MatButtonModule,
    MatIconModule,
    MatTooltipModule,
    MatSnackBarModule,
    MatProgressSpinnerModule,
  ],
  templateUrl: './lista-usuarios.component.html',
  styleUrl: './lista-usuarios.component.scss',
})
export class ListaUsuariosComponent implements OnInit {
  readonly usuarios = signal<UsuarioVista[]>([]);
  readonly tabActiva = signal<'todos' | 'usuario' | 'cliente'>('todos');
  readonly cargando = signal(false);

  readonly columnasVisibles = ['usuario', 'correo', 'rol', 'tipo', 'ultimoAcceso', 'estado', 'acciones'];

  constructor(
    private usuariosService: UsuariosService,
    private snackBar: MatSnackBar,
  ) {}

  ngOnInit(): void {
    this.cargarUsuarios();
  }

  cargarUsuarios(): void {
    this.cargando.set(true);
    this.usuariosService
      .obtenerTodos()
      .pipe(
        catchError(() => {
          this.snackBar.open('Error al cargar usuarios', 'Cerrar', {
            duration: 4000,
            panelClass: 'snack-error',
          });
          this.cargando.set(false);
          return EMPTY;
        }),
      )
      .subscribe((datos) => {
        const vista: UsuarioVista[] = datos.map((u) => ({
          id: u.id,
          nombre: u.nombre,
          correo: u.correo,
          rol: u.roles?.nombre ?? 'Sin rol',
          tipo: (u as any).tipo === 'cliente' ? 'cliente' : 'usuario',
          estado: u.activo !== false ? 'activo' : 'inactivo',
          ultimoAcceso: u.creado_en ? new Date(u.creado_en).toLocaleDateString('es-PE') : '—',
        }));
        this.usuarios.set(vista);
        this.cargando.set(false);
      });
  }

  usuariosFiltrados(): UsuarioVista[] {
    const tab = this.tabActiva();
    if (tab === 'todos') return this.usuarios();
    return this.usuarios().filter((u) => u.tipo === tab);
  }

  contarTipo(tipo: string): number {
    return this.usuarios().filter((u) => u.tipo === tipo).length;
  }

  eliminar(id: string): void {
    if (confirm('¿Estás seguro de eliminar este usuario?')) {
      this.usuariosService
        .eliminar(id)
        .pipe(
          catchError(() => {
            this.snackBar.open('Error al eliminar el usuario', 'Cerrar', {
              duration: 4000,
              panelClass: 'snack-error',
            });
            return EMPTY;
          }),
        )
        .subscribe(() => {
          this.snackBar.open('Usuario eliminado', 'Cerrar', { duration: 3000 });
          this.cargarUsuarios();
        });
    }
  }

  toggleActivo(usuario: UsuarioVista): void {
    const nuevoEstado = usuario.estado === 'activo' ? false : true;
    this.usuariosService
      .actualizar(usuario.id, { activo: nuevoEstado })
      .pipe(
        catchError(() => {
          this.snackBar.open('Error al cambiar el estado del usuario', 'Cerrar', {
            duration: 4000,
            panelClass: 'snack-error',
          });
          return EMPTY;
        }),
      )
      .subscribe(() => {
        this.snackBar.open(
          `Usuario ${nuevoEstado ? 'activado' : 'desactivado'}`,
          'Cerrar',
          { duration: 3000 }
        );
        this.cargarUsuarios();
      });
  }
}
