import { Component, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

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
  imports: [CommonModule, RouterLink],
  template: `
    <div class="pagina-encabezado">
      <div class="pagina-encabezado__info">
        <h1>Proveedores</h1>
        <p>Gestiona los proveedores del sistema</p>
      </div>
      <div class="pagina-encabezado__acciones">
        <a routerLink="nuevo" class="btn btn--primario">
          <span class="material-icons-round">add</span> Nuevo Proveedor
        </a>
      </div>
    </div>

    <div class="tarjeta" style="padding: 0;">
      <div class="tabla-contenedor">
        <table class="tabla">
          <thead>
            <tr>
              <th>Proveedor</th>
              <th>RUC</th>
              <th>Contacto</th>
              <th>Teléfono</th>
              <th>Correo</th>
              <th>Total Compras</th>
              <th>Última Compra</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            @for (prov of proveedores(); track prov.id) {
              <tr>
                <td>
                  <div class="d-flex items-center gap-1">
                    <div class="prov-avatar">{{ prov.nombre.charAt(0) }}</div>
                    <span class="fw-600">{{ prov.nombre }}</span>
                  </div>
                </td>
                <td class="text-muted text-sm">{{ prov.ruc }}</td>
                <td>{{ prov.contacto }}</td>
                <td class="text-muted">{{ prov.telefono }}</td>
                <td class="text-muted text-sm">{{ prov.correo }}</td>
                <td class="fw-600" style="color: var(--color-primario)">
                  S/ {{ prov.totalCompras | number:'1.2-2' }}
                </td>
                <td class="text-muted text-sm">{{ prov.ultimaCompra }}</td>
                <td>
                  <div class="d-flex gap-1">
                    <a [routerLink]="['editar', prov.id]" class="btn btn--fantasma btn--sm">
                      <span class="material-icons-round">edit</span>
                    </a>
                    <a routerLink="/dashboard/compras/nueva-compra" class="btn btn--primario btn--sm" title="Nueva compra a este proveedor">
                      <span class="material-icons-round">add_shopping_cart</span>
                    </a>
                  </div>
                </td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    </div>
  `,
  styles: [`
    .prov-avatar {
      width: 34px; height: 34px;
      border-radius: 50%;
      background: var(--color-info-bg);
      color: var(--color-info);
      font-weight: 700; font-size: 0.875rem;
      display: flex; align-items: center; justify-content: center;
      flex-shrink: 0;
    }
  `],
})
export class ListaProveedoresComponent implements OnInit {
  readonly proveedores = signal<Proveedor[]>([]);

  ngOnInit(): void {
    this.proveedores.set([
      { id: '1', nombre: 'TechWorld SAC', ruc: '20123456789', contacto: 'Carlos Mendoza', telefono: '987-654-321', correo: 'ventas@techworld.pe', totalCompras: 45000, ultimaCompra: '06/04/2026' },
      { id: '2', nombre: 'Distribuidora Lima', ruc: '20987654321', contacto: 'Ana Torres', telefono: '912-345-678', correo: 'pedidos@distlima.pe', totalCompras: 28500, ultimaCompra: '04/04/2026' },
      { id: '3', nombre: 'Importaciones Sur', ruc: '20456789123', contacto: 'Juan Ríos', telefono: '965-123-456', correo: 'compras@impsur.pe', totalCompras: 15200, ultimaCompra: '01/04/2026' },
    ]);
  }
}
