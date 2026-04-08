import { Component, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, ActivatedRoute, RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatOptionModule } from '@angular/material/core';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatIconModule } from '@angular/material/icon';

/**
 * Formulario para crear y editar productos.
 * Se reutiliza para ambas operaciones detectando el parámetro :id en la ruta.
 */
@Component({
  selector: 'app-formulario-producto',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterLink,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatOptionModule,
    MatSnackBarModule,
    MatProgressSpinnerModule,
    MatIconModule,
  ],
  templateUrl: './formulario-producto.component.html',
  styleUrl: './formulario-producto.component.scss',
})
export class FormularioProductoComponent implements OnInit {
  formulario!: FormGroup;
  esEdicion = signal(false);
  guardando = signal(false);

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private route: ActivatedRoute,
    private snackBar: MatSnackBar,
  ) {}

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    this.esEdicion.set(!!id);

    this.formulario = this.fb.group({
      nombre: ['', [Validators.required, Validators.minLength(2)]],
      codigo: ['', Validators.required],
      descripcion: [''],
      categoriaId: [''],
      unidadMedida: ['unidad'],
      precioCompra: [null, [Validators.required, Validators.min(0)]],
      precioVenta: [null, [Validators.required, Validators.min(0)]],
      stock: [0, [Validators.required, Validators.min(0)]],
      stockMinimo: [5, Validators.min(0)],
      activo: [true],
    });

    if (this.esEdicion()) {
      // En producción: cargar datos del producto desde el servicio
      this.formulario.patchValue({
        nombre: 'Laptop HP 15"', codigo: 'PROD-001', descripcion: 'Laptop para uso profesional',
        precioCompra: 650, precioVenta: 1200, stock: 15, stockMinimo: 5, activo: true,
      });
    }
  }

  margenGanancia(): number {
    const { precioCompra, precioVenta } = this.formulario.value;
    if (!precioCompra || !precioVenta || precioCompra <= 0) return 0;
    return ((precioVenta - precioCompra) / precioCompra) * 100;
  }

  guardar(): void {
    if (this.formulario.invalid) return;
    this.guardando.set(true);
    // Simulación de guardado (en producción: llamar al servicio)
    setTimeout(() => {
      this.snackBar.open(
        this.esEdicion() ? 'Producto actualizado' : 'Producto creado',
        'Cerrar',
        { duration: 3000 },
      );
      this.router.navigate(['/dashboard/inventario/productos']);
    }, 800);
  }
}
