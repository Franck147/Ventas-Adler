import { Component, signal, OnInit, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { catchError, EMPTY } from 'rxjs';
import { RolesService, Rol as RolBackend } from '../../../../core/services/roles.service';

interface Rol {
  id: string;
  nombre: string;
  descripcion: string;
  totalUsuarios: number;
  permisos: string[];
  esProtegido: boolean;
}

/** Listado de roles del sistema */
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
  readonly roles = signal<Rol[]>([]);
  readonly cargando = signal(false);

  private textoBusqueda = '';
  readonly rolesFiltrados = computed(() =>
    this.roles().filter((r) =>
      !this.textoBusqueda ||
      r.nombre.toLowerCase().includes(this.textoBusqueda) ||
      r.descripcion.toLowerCase().includes(this.textoBusqueda),
    ),
  );

  constructor(
    private snackBar: MatSnackBar,
    private rolesService: RolesService,
  ) {}

  ngOnInit(): void {
    this.cargando.set(true);
    this.rolesService.obtenerTodos().pipe(
      catchError(() => {
        this.snackBar.open('Error al cargar los roles', 'Cerrar', { duration: 4000 });
        this.cargando.set(false);
        return EMPTY;
      }),
    ).subscribe((datos: RolBackend[]) => {
      const mapped: Rol[] = datos.map((r) => ({
        id: r.id,
        nombre: r.nombre,
        descripcion: r.descripcion ?? '',
        totalUsuarios: 0,
        permisos: r.permisos_roles?.map((pr) => pr.permiso) ?? [],
        esProtegido: r.nombre.toLowerCase() === 'administrador',
      }));
      this.roles.set(mapped);
      this.cargando.set(false);
    });
  }

  filtrar(event: Event): void {
    this.textoBusqueda = (event.target as HTMLInputElement).value.toLowerCase();
    // Trigger computed recomputation by updating signal
    this.roles.update((r) => [...r]);
  }
}
