import { Component, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, ActivatedRoute, RouterLink } from '@angular/router';

/**
 * Formulario para crear y editar productos.
 * Se reutiliza para ambas operaciones detectando el parámetro :id en la ruta.
 */
@Component({
  selector: 'app-formulario-producto',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  template: `
    <div class="pagina-encabezado">
      <div class="pagina-encabezado__info">
        <h1>{{ esEdicion() ? 'Editar Producto' : 'Nuevo Producto' }}</h1>
        <p>{{ esEdicion() ? 'Modifica los datos del producto' : 'Completa el formulario para agregar un producto' }}</p>
      </div>
      <div class="pagina-encabezado__acciones">
        <a routerLink="/dashboard/inventario/productos" class="btn btn--fantasma">
          <span class="material-icons-round">arrow_back</span>
          Volver
        </a>
      </div>
    </div>

    <form [formGroup]="formulario" (ngSubmit)="guardar()">
      <div style="display: grid; grid-template-columns: 2fr 1fr; gap: 1.5rem; align-items: start;">

        <!-- Columna principal -->
        <div style="display: flex; flex-direction: column; gap: 1.25rem;">
          <div class="tarjeta">
            <div class="tarjeta__encabezado">
              <h3 class="tarjeta__titulo">Información General</h3>
            </div>

            <div class="grid-form">
              <div class="campo-form">
                <label>Nombre del producto *</label>
                <input type="text" formControlName="nombre" placeholder="Ej: Laptop HP 15&quot;" />
                @if (formulario.get('nombre')?.invalid && formulario.get('nombre')?.touched) {
                  <span class="error-mensaje">El nombre es requerido</span>
                }
              </div>
              <div class="campo-form">
                <label>Código / SKU *</label>
                <input type="text" formControlName="codigo" placeholder="Ej: PROD-001" />
              </div>
            </div>

            <div class="campo-form">
              <label>Descripción</label>
              <textarea formControlName="descripcion" placeholder="Descripción del producto..."></textarea>
            </div>

            <div class="grid-form">
              <div class="campo-form">
                <label>Categoría</label>
                <select formControlName="categoriaId">
                  <option value="">Seleccionar categoría</option>
                  <option value="1">Electrónica</option>
                  <option value="2">Periféricos</option>
                  <option value="3">Accesorios</option>
                </select>
              </div>
              <div class="campo-form">
                <label>Unidad de medida</label>
                <select formControlName="unidadMedida">
                  <option value="unidad">Unidad</option>
                  <option value="kg">Kilogramo</option>
                  <option value="litro">Litro</option>
                  <option value="caja">Caja</option>
                </select>
              </div>
            </div>
          </div>

          <div class="tarjeta">
            <div class="tarjeta__encabezado">
              <h3 class="tarjeta__titulo">Precios</h3>
            </div>
            <div class="grid-form">
              <div class="campo-form">
                <label>Precio de compra (S/) *</label>
                <input type="number" formControlName="precioCompra" placeholder="0.00" min="0" step="0.01" />
              </div>
              <div class="campo-form">
                <label>Precio de venta (S/) *</label>
                <input type="number" formControlName="precioVenta" placeholder="0.00" min="0" step="0.01" />
              </div>
            </div>
            @if (margenGanancia() > 0) {
              <div class="margen-info">
                <span class="material-icons-round">trending_up</span>
                Margen de ganancia: <strong>{{ margenGanancia() | number:'1.1-1' }}%</strong>
              </div>
            }
          </div>
        </div>

        <!-- Columna lateral -->
        <div style="display: flex; flex-direction: column; gap: 1.25rem;">
          <div class="tarjeta">
            <div class="tarjeta__encabezado">
              <h3 class="tarjeta__titulo">Stock</h3>
            </div>
            <div class="campo-form">
              <label>Stock inicial *</label>
              <input type="number" formControlName="stock" placeholder="0" min="0" />
            </div>
            <div class="campo-form">
              <label>Stock mínimo</label>
              <input type="number" formControlName="stockMinimo" placeholder="5" min="0" />
              <small class="text-muted text-sm">Alerta cuando el stock baje de este valor</small>
            </div>
          </div>

          <div class="tarjeta">
            <div class="tarjeta__encabezado">
              <h3 class="tarjeta__titulo">Estado</h3>
            </div>
            <label class="toggle-switch">
              <input type="checkbox" formControlName="activo" />
              <div class="toggle-switch__track">
                <div class="toggle-switch__thumb"></div>
              </div>
              <span>Producto activo</span>
            </label>
          </div>

          <div style="display: flex; flex-direction: column; gap: 0.75rem;">
            <button
              type="submit"
              class="btn btn--primario btn--lg w-full"
              [disabled]="formulario.invalid || guardando()"
            >
              @if (guardando()) {
                <span>Guardando...</span>
              } @else {
                <span class="material-icons-round">save</span>
                {{ esEdicion() ? 'Actualizar' : 'Guardar' }} Producto
              }
            </button>
            <a routerLink="/dashboard/inventario/productos" class="btn btn--secundario btn--lg w-full">
              Cancelar
            </a>
          </div>
        </div>

      </div>
    </form>
  `,
  styles: [`
    .margen-info {
      display: flex; align-items: center; gap: 0.5rem;
      padding: 0.625rem 0.875rem;
      background: var(--color-exito-bg);
      color: #166534;
      border-radius: var(--borde-radio);
      font-size: var(--fuente-tamano-sm);
      .material-icons-round { font-size: 18px; }
    }
    .toggle-switch {
      display: flex; align-items: center; gap: 0.75rem;
      cursor: pointer;
      input { display: none; }
      &__track {
        width: 44px; height: 24px;
        background: var(--borde-color);
        border-radius: 12px;
        position: relative;
        transition: background var(--transicion);
        flex-shrink: 0;
      }
      &__thumb {
        width: 18px; height: 18px;
        background: white;
        border-radius: 50%;
        position: absolute;
        top: 3px; left: 3px;
        transition: transform var(--transicion);
        box-shadow: var(--sombra-sm);
      }
      input:checked + &__track {
        background: var(--color-primario);
        .toggle-switch__thumb { transform: translateX(20px); }
      }
      span { font-size: var(--fuente-tamano-sm); color: var(--texto-primario); }
    }
  `],
})
export class FormularioProductoComponent implements OnInit {
  formulario!: FormGroup;
  esEdicion = signal(false);
  guardando = signal(false);

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private route: ActivatedRoute,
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
      this.router.navigate(['/dashboard/inventario/productos']);
    }, 800);
  }
}
