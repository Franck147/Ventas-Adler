import { Component, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { catchError, EMPTY } from 'rxjs';
import { RolesService } from '../../../../core/services/roles.service';

interface GrupoPermisos {
  modulo: string;
  icono: string;
  permisos: { clave: string; etiqueta: string; activo: boolean }[];
}

/** Configuración de permisos para un rol específico */
@Component({
  selector: 'app-permisos-rol',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RouterLink,
    MatButtonModule,
    MatIconModule,
    MatCheckboxModule,
    MatSnackBarModule,
  ],
  templateUrl: './permisos-rol.component.html',
  styleUrl: './permisos-rol.component.scss',
})
export class PermisosRolComponent implements OnInit {
  readonly nombreRol = signal('');
  readonly grupos = signal<GrupoPermisos[]>([]);
  readonly cargando = signal(false);

  private rolId = '';

  /** Estructura de módulos con sus claves de permiso posibles */
  private readonly MODULOS: GrupoPermisos[] = [
    {
      modulo: 'Ventas', icono: 'point_of_sale',
      permisos: [
        { clave: 'ventas.ver', etiqueta: 'Ver historial de ventas', activo: false },
        { clave: 'ventas.crear', etiqueta: 'Registrar nuevas ventas', activo: false },
        { clave: 'ventas.anular', etiqueta: 'Anular ventas', activo: false },
      ],
    },
    {
      modulo: 'Inventario', icono: 'inventory_2',
      permisos: [
        { clave: 'productos.ver', etiqueta: 'Ver productos', activo: false },
        { clave: 'productos.crear', etiqueta: 'Crear productos', activo: false },
        { clave: 'productos.editar', etiqueta: 'Editar productos', activo: false },
        { clave: 'productos.eliminar', etiqueta: 'Eliminar productos', activo: false },
      ],
    },
    {
      modulo: 'Compras', icono: 'shopping_cart',
      permisos: [
        { clave: 'compras.ver', etiqueta: 'Ver historial de compras', activo: false },
        { clave: 'compras.crear', etiqueta: 'Registrar compras', activo: false },
      ],
    },
    {
      modulo: 'Reportes', icono: 'bar_chart',
      permisos: [
        { clave: 'reportes.ver', etiqueta: 'Ver reportes generales', activo: false },
        { clave: 'reportes.exportar', etiqueta: 'Exportar reportes', activo: false },
      ],
    },
  ];

  constructor(
    private route: ActivatedRoute,
    private snackBar: MatSnackBar,
    private rolesService: RolesService,
  ) {}

  ngOnInit(): void {
    this.rolId = this.route.snapshot.paramMap.get('id') ?? '';

    if (!this.rolId) {
      this.snackBar.open('ID de rol no especificado', 'Cerrar', { duration: 4000 });
      this.grupos.set(this.clonarModulos([]));
      return;
    }

    this.cargando.set(true);
    this.rolesService.obtenerPermisos(this.rolId).pipe(
      catchError(() => {
        this.snackBar.open('Error al cargar los permisos del rol', 'Cerrar', { duration: 4000 });
        this.cargando.set(false);
        this.grupos.set(this.clonarModulos([]));
        return EMPTY;
      }),
    ).subscribe((rol) => {
      this.nombreRol.set(rol.nombre);
      const permisosActivos = new Set(
        (rol.permisos_roles ?? []).map((pr) => pr.permiso),
      );
      this.grupos.set(this.clonarModulos([...permisosActivos]));
      this.cargando.set(false);
    });
  }

  private clonarModulos(permisosActivos: string[]): GrupoPermisos[] {
    return this.MODULOS.map((grupo) => ({
      ...grupo,
      permisos: grupo.permisos.map((p) => ({
        ...p,
        activo: permisosActivos.includes(p.clave),
      })),
    }));
  }

  todosActivos(grupo: GrupoPermisos): boolean {
    return grupo.permisos.every((p) => p.activo);
  }

  toggleGrupo(grupo: GrupoPermisos): void {
    const activar = !this.todosActivos(grupo);
    this.grupos.update((gs) =>
      gs.map((g) =>
        g.modulo === grupo.modulo
          ? { ...g, permisos: g.permisos.map((p) => ({ ...p, activo: activar })) }
          : g,
      ),
    );
  }

  guardar(): void {
    const permisos = this.grupos()
      .flatMap((g) => g.permisos)
      .filter((p) => p.activo)
      .map((p) => p.clave);

    this.rolesService.actualizarPermisos(this.rolId, permisos).pipe(
      catchError(() => {
        this.snackBar.open('Error al guardar los permisos', 'Cerrar', { duration: 4000 });
        return EMPTY;
      }),
    ).subscribe(() => {
      this.snackBar.open('Permisos guardados exitosamente', 'Cerrar', { duration: 3000 });
    });
  }
}
