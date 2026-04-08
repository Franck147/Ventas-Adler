import { Component, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MatTableModule } from '@angular/material/table';
import { MatPaginatorModule } from '@angular/material/paginator';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';

interface Proveedor {
  id: string;
  nombre: string;
  ruc: string;
  contacto: string;
  telefono: string;
  correo: string;
  totalCompras: number;
  ultimaCompra: string;
}

/** Listado de proveedores */
@Component({
  selector: 'app-lista-proveedores',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    MatTableModule,
    MatPaginatorModule,
    MatButtonModule,
    MatIconModule,
    MatTooltipModule,
  ],
  templateUrl: './lista-proveedores.component.html',
  styleUrl: './lista-proveedores.component.scss',
})
export class ListaProveedoresComponent implements OnInit {
  readonly proveedores = signal<Proveedor[]>([]);
  readonly columnas = ['nombre', 'ruc', 'contacto', 'telefono', 'correo', 'totalCompras', 'ultimaCompra', 'acciones'];

  ngOnInit(): void {
    this.proveedores.set([
      { id: '1', nombre: 'TechWorld SAC', ruc: '20123456789', contacto: 'Carlos Mendoza', telefono: '987-654-321', correo: 'ventas@techworld.pe', totalCompras: 45000, ultimaCompra: '06/04/2026' },
      { id: '2', nombre: 'Distribuidora Lima', ruc: '20987654321', contacto: 'Ana Torres', telefono: '912-345-678', correo: 'pedidos@distlima.pe', totalCompras: 28500, ultimaCompra: '04/04/2026' },
      { id: '3', nombre: 'Importaciones Sur', ruc: '20456789123', contacto: 'Juan Ríos', telefono: '965-123-456', correo: 'compras@impsur.pe', totalCompras: 15200, ultimaCompra: '01/04/2026' },
    ]);
  }
}
