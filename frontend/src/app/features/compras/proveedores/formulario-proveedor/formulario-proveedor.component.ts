import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

/** Formulario para registrar/editar un proveedor */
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
  ],
  templateUrl: './formulario-proveedor.component.html',
  styleUrl: './formulario-proveedor.component.scss',
})
export class FormularioProveedorComponent {
  formulario: FormGroup;

  constructor(private fb: FormBuilder, private router: Router) {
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

  guardar(): void {
    if (this.formulario.valid) {
      this.router.navigate(['/dashboard/compras/proveedores']);
    }
  }
}
