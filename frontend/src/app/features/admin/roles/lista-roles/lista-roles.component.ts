import { Component, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';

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
  ],
  templateUrl: './lista-roles.component.html',
  styleUrl: './lista-roles.component.scss',
})
export class ListaRolesComponent implements OnInit {
  readonly roles = signal<Rol[]>([]);

  ngOnInit(): void {
    this.roles.set([
      { id: '1', nombre: 'Administrador', descripcion: 'Acceso completo al sistema', totalUsuarios: 1, permisos: ['Ventas', 'Compras', 'Inventario', 'Reportes', 'Usuarios', 'Roles'], esProtegido: true },
      { id: '2', nombre: 'Vendedor', descripcion: 'Puede registrar y consultar ventas', totalUsuarios: 2, permisos: ['Ventas', 'Inventario (consulta)', 'Clientes'], esProtegido: false },
      { id: '3', nombre: 'Almacenero', descripcion: 'Gestiona el inventario y compras', totalUsuarios: 1, permisos: ['Inventario', 'Compras', 'Proveedores', 'Kardex'], esProtegido: false },
      { id: '4', nombre: 'Contador', descripcion: 'Acceso a reportes y finanzas', totalUsuarios: 0, permisos: ['Reportes', 'Ventas (consulta)', 'Compras (consulta)'], esProtegido: false },
    ]);
  }
}
