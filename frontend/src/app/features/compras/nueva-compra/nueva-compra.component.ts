import { Component, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatOptionModule } from '@angular/material/core';
import { MatTooltipModule } from '@angular/material/tooltip';

interface ItemCompra {
  productoId: string;
  nombre: string;
  cantidad: number;
  precioUnitario: number;
  subtotal: number;
}

/** Interfaz para registrar una nueva compra / ingreso de stock */
@Component({
  selector: 'app-nueva-compra',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterLink,
    MatTableModule,
    MatButtonModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatOptionModule,
    MatTooltipModule,
  ],
  templateUrl: './nueva-compra.component.html',
  styleUrl: './nueva-compra.component.scss',
})
export class NuevaCompraComponent {
  readonly hoy = new Date().toISOString().split('T')[0];
  readonly items = signal<ItemCompra[]>([]);
  readonly columnasItems = ['nombre', 'cantidad', 'precioUnitario', 'subtotal', 'eliminar'];

  readonly subtotal = computed(() =>
    this.items().reduce((acc, item) => acc + item.subtotal, 0),
  );
  readonly igv = computed(() => this.subtotal() * 0.18);
  readonly total = computed(() => this.subtotal() + this.igv());

  agregarItem(): void {
    // En producción: abrir modal de búsqueda de productos
    this.items.update((lista) => [
      ...lista,
      {
        productoId: `prod-${Date.now()}`,
        nombre: 'Producto de ejemplo',
        cantidad: 1,
        precioUnitario: 100,
        subtotal: 100,
      },
    ]);
  }

  actualizarCantidad(index: number, event: Event): void {
    const cantidad = +(event.target as HTMLInputElement).value;
    this.items.update((lista) =>
      lista.map((item, i) =>
        i === index
          ? { ...item, cantidad, subtotal: cantidad * item.precioUnitario }
          : item,
      ),
    );
  }

  actualizarPrecio(index: number, event: Event): void {
    const precio = +(event.target as HTMLInputElement).value;
    this.items.update((lista) =>
      lista.map((item, i) =>
        i === index
          ? { ...item, precioUnitario: precio, subtotal: item.cantidad * precio }
          : item,
      ),
    );
  }

  eliminarItem(index: number): void {
    this.items.update((lista) => lista.filter((_, i) => i !== index));
  }
}
