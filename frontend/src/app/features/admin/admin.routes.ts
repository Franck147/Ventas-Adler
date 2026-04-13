import { Routes } from '@angular/router';

/**
 * Rutas del módulo Administración.
 * Base: /dashboard/admin
 */
export const adminRutas: Routes = [
  { path: '', redirectTo: 'usuarios', pathMatch: 'full' },

  // Usuarios
  {
    path: 'usuarios',
    loadComponent: () =>
      import('./usuarios/lista-usuarios/lista-usuarios.component').then(
        (m) => m.ListaUsuariosComponent,
      ),
    title: 'Usuarios y Clientes',
  },
  {
    path: 'usuarios/nuevo',
    loadComponent: () =>
      import('./usuarios/formulario-usuario/formulario-usuario.component').then(
        (m) => m.FormularioUsuarioComponent,
      ),
    title: 'Nuevo Usuario',
  },
  {
    path: 'usuarios/editar/:id',
    loadComponent: () =>
      import('./usuarios/formulario-usuario/formulario-usuario.component').then(
        (m) => m.FormularioUsuarioComponent,
      ),
    title: 'Editar Usuario',
  },

  // Roles
  {
    path: 'roles',
    loadComponent: () =>
      import('./roles/lista-roles/lista-roles.component').then(
        (m) => m.ListaRolesComponent,
      ),
    title: 'Roles del Sistema',
  },
  {
    path: 'roles/nuevo',
    loadComponent: () =>
      import('./roles/crear-rol/crear-rol.component').then(
        (m) => m.CrearRolComponent,
      ),
    title: 'Nuevo Rol',
  },
  {
    path: 'roles/permisos/:id',
    loadComponent: () =>
      import('./roles/permisos-rol/permisos-rol.component').then(
        (m) => m.PermisosRolComponent,
      ),
    title: 'Permisos del Rol',
  },
];
