import { Component, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';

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
  readonly nombreRol = signal('Vendedor');
  readonly grupos = signal<GrupoPermisos[]>([]);

  constructor(
    private route: ActivatedRoute,
    private snackBar: MatSnackBar,
  ) {}

  ngOnInit(): void {
    const rolId = this.route.snapshot.paramMap.get('id') ?? '';
    // TODO: cargar permisos reales del rolId desde el servicio
    void rolId;
    this.grupos.set([
      {
        modulo: 'Ventas', icono: 'point_of_sale',
        permisos: [
          { clave: 'ventas.ver', etiqueta: 'Ver historial de ventas', activo: true },
          { clave: 'ventas.crear', etiqueta: 'Registrar nuevas ventas', activo: true },
          { clave: 'ventas.anular', etiqueta: 'Anular ventas', activo: false },
        ],
      },
      {
        modulo: 'Inventario', icono: 'inventory_2',
        permisos: [
          { clave: 'productos.ver', etiqueta: 'Ver productos', activo: true },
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
    ]);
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
    this.snackBar.open('Permisos guardados exitosamente', 'Cerrar', { duration: 3000 });
  }
}
