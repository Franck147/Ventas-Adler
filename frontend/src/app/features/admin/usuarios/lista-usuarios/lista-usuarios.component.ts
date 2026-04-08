import { Component, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';

interface Usuario {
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
  ],
  templateUrl: './lista-usuarios.component.html',
  styleUrl: './lista-usuarios.component.scss',
})
export class ListaUsuariosComponent implements OnInit {
  readonly usuarios = signal<Usuario[]>([]);
  readonly tabActiva = signal<'todos' | 'usuario' | 'cliente'>('todos');

  readonly columnasVisibles = ['usuario', 'correo', 'rol', 'tipo', 'ultimoAcceso', 'estado', 'acciones'];

  usuariosFiltrados(): Usuario[] {
    const tab = this.tabActiva();
    if (tab === 'todos') return this.usuarios();
    return this.usuarios().filter((u) => u.tipo === tab);
  }

  contarTipo(tipo: string): number {
    return this.usuarios().filter((u) => u.tipo === tipo).length;
  }

  ngOnInit(): void {
    this.usuarios.set([
      { id: '1', nombre: 'Admin Sistema', correo: 'admin@empresa.com', rol: 'Administrador', tipo: 'usuario', estado: 'activo', ultimoAcceso: 'Hoy 10:30' },
      { id: '2', nombre: 'Vendedor 1', correo: 'vendedor1@empresa.com', rol: 'Vendedor', tipo: 'usuario', estado: 'activo', ultimoAcceso: 'Hoy 09:15' },
      { id: '3', nombre: 'María García', correo: 'mgarcia@email.com', rol: 'Cliente', tipo: 'cliente', estado: 'activo', ultimoAcceso: '05/04/2026' },
      { id: '4', nombre: 'Carlos Pérez', correo: 'cperez@email.com', rol: 'Cliente', tipo: 'cliente', estado: 'activo', ultimoAcceso: '04/04/2026' },
      { id: '5', nombre: 'Almacenero', correo: 'almacen@empresa.com', rol: 'Almacén', tipo: 'usuario', estado: 'inactivo', ultimoAcceso: '01/04/2026' },
    ]);
  }
}
