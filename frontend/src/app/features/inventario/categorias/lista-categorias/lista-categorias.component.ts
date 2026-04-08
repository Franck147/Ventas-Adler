import { Component, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';

interface Categoria {
  id: string;
  nombre: string;
  descripcion: string;
  totalProductos: number;
  activo: boolean;
}

/** Listado de categorías del inventario */
@Component({
  selector: 'app-lista-categorias',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    MatButtonModule,
    MatIconModule,
    MatTooltipModule,
    MatSnackBarModule,
  ],
  templateUrl: './lista-categorias.component.html',
  styleUrl: './lista-categorias.component.scss',
})
export class ListaCategoriasComponent implements OnInit {
  readonly categorias = signal<Categoria[]>([]);

  constructor(private snackBar: MatSnackBar) {}

  ngOnInit(): void {
    this.categorias.set([
      { id: '1', nombre: 'Electrónica', descripcion: 'Dispositivos y equipos electrónicos', totalProductos: 45, activo: true },
      { id: '2', nombre: 'Periféricos', descripcion: 'Accesorios para computadoras', totalProductos: 28, activo: true },
      { id: '3', nombre: 'Almacenamiento', descripcion: 'Discos, memorias y almacenamiento', totalProductos: 15, activo: true },
      { id: '4', nombre: 'Audio', descripcion: 'Audífonos, parlantes y micrófonos', totalProductos: 12, activo: true },
      { id: '5', nombre: 'Monitores', descripcion: 'Pantallas y displays', totalProductos: 8, activo: true },
      { id: '6', nombre: 'Cables', descripcion: 'Cables y conectores', totalProductos: 32, activo: true },
    ]);
  }

  eliminar(id: string): void {
    if (confirm('¿Estás seguro de eliminar esta categoría?')) {
      this.categorias.update((lista) => lista.filter((c) => c.id !== id));
      this.snackBar.open('Categoría eliminada', 'Cerrar', { duration: 3000 });
    }
  }
}
