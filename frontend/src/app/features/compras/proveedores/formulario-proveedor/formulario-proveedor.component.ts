import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink, ActivatedRoute } from '@angular/router'; // Añadido ActivatedRoute
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { catchError, EMPTY } from 'rxjs';
import { ProveedoresService } from '../../../../core/services/proveedores.service';

@Component({
  selector: 'app-formulario-proveedor',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterLink,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatSnackBarModule,
  ],
  templateUrl: './formulario-proveedor.component.html',
  styleUrl: './formulario-proveedor.component.scss',
})
export class FormularioProveedorComponent implements OnInit {
  formulario: FormGroup;
  guardando = signal(false);
  esEdicion = false;
  proveedorId: string | null = null;

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private route: ActivatedRoute, // Inyectado para capturar el ID
    private snackBar: MatSnackBar,
    private proveedoresService: ProveedoresService,
  ) {
    this.formulario = this.fb.group({
      nombre: ['', Validators.required],
      ruc: ['', [Validators.minLength(11), Validators.maxLength(11)]],
      contacto: [''],
      telefono: [''],
      correo: ['', Validators.email],
      direccion: [''],
      notas: [''],
    });
  }

  ngOnInit(): void {
    // Detectamos si recibimos un ID por la URL
    this.proveedorId = this.route.snapshot.paramMap.get('id');
    
    if (this.proveedorId) {
      this.esEdicion = true;
      this.cargarDatosProveedor(this.proveedorId);
    }
  }

  cargarDatosProveedor(id: string): void {
    this.proveedoresService.obtenerPorId(id).pipe(
      catchError(() => {
        this.snackBar.open('Error al cargar datos del proveedor', 'Cerrar', { duration: 3000 });
        this.router.navigate(['/dashboard/compras/proveedores']);
        return EMPTY;
      })
    ).subscribe((prov) => {
      this.formulario.patchValue(prov); // Llenamos el formulario con los datos del backend
    });
  }

  guardar(): void {
    if (this.formulario.invalid) {
      this.formulario.markAllAsTouched();
      return;
    }

    this.guardando.set(true);

    // Decidimos si llamar a crear() o actualizar()
    const operacion = this.esEdicion 
      ? this.proveedoresService.actualizar(this.proveedorId!, this.formulario.value)
      : this.proveedoresService.crear(this.formulario.value);

    operacion.pipe(
      catchError((err) => {
        const mensaje = err?.error?.message ?? 'Error al procesar la solicitud';
        this.snackBar.open(mensaje, 'Cerrar', { duration: 4000 });
        this.guardando.set(false);
        return EMPTY;
      })
    ).subscribe(() => {
      this.snackBar.open(
        this.esEdicion ? 'Proveedor actualizado con éxito' : 'Proveedor creado con éxito', 
        'Cerrar', 
        { duration: 3000 }
      );
      this.router.navigate(['/dashboard/compras/proveedores']);
    });
  }
}