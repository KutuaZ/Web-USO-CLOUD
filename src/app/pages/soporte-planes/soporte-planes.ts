import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import {
  CatalogService,
  CategoryConfig,
  PlanApi,
  PlanPayload
} from '../../shared/services/catalog.service';

@Component({
  selector: 'app-soporte-planes',
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './soporte-planes.html',
  styleUrl: './soporte-planes.css'
})
export class SoportePlanes implements OnInit {
  categorias: CategoryConfig[] = [];
  planes: PlanApi[] = [];
  errorCargaPlanes = '';
  mensaje = '';
  mensajeEsError = false;
  editando = false;
  editandoPlanId: string | null = null;
  categorySlug = '';
  productForm;
  private imageSelectionToken = 0;
  private readonly maxImageFileSize = 8 * 1024 * 1024;
  private readonly maxImageDimension = 1200;

  /** Inicializa el formulario reactivo y sus validaciones. */
  constructor(
    private formBuilder: FormBuilder,
    private catalogService: CatalogService,
    private changeDetector: ChangeDetectorRef
  ) {
    this.cargarCategorias();
    this.categorySlug = this.categorias[0]?.slug || '';
    this.productForm = this.formBuilder.nonNullable.group({
      nombre: ['', [Validators.required, Validators.pattern(/\S/)]],
      imagen: ['', [Validators.required, Validators.pattern(/\S/)]],
      alt: ['', [Validators.required, Validators.pattern(/\S/)]],
      descripcion: ['', [Validators.required, Validators.pattern(/\S/)]],
      descripcionCorta: ['', [Validators.required, Validators.pattern(/\S/)]],
      precio: ['', [
        Validators.required,
        Validators.pattern(/^[1-9]\d*$/),
        Validators.min(1)
      ]],
      tieneDescuento: [false],
      textoBadge: ['Sin descuento', Validators.required]
    });
  }

  ngOnInit(): void {
    this.cargarPlanes();
  }

  get planesCategoriaSeleccionada(): PlanApi[] {
    return this.planes.filter((plan) => plan.category === this.categorySlug);
  }

  get categoriaSeleccionada(): CategoryConfig | undefined {
    return this.categorias.find((categoria) => categoria.slug === this.categorySlug);
  }

  formatearPrecio(precio: number): string {
    return this.catalogService.formatPrice(precio);
  }

  cambiarCategoria(slug: string): void {
    this.categorySlug = slug;
    this.limpiarFormulario();
  }

  nuevoPlan(): void {
    this.imageSelectionToken++;
    this.editando = false;
    this.editandoPlanId = null;
    this.productForm.reset({
      nombre: '',
      imagen: '',
      alt: '',
      descripcion: '',
      descripcionCorta: '',
      precio: '',
      tieneDescuento: false,
      textoBadge: 'Sin descuento'
    });
    this.mensaje = '';
    this.mensajeEsError = false;
  }

  /** Carga un plan en el formulario y activa el modo de edición. */
  editarPlan(plan: PlanApi): void {
    this.imageSelectionToken++;
    this.editando = true;
    this.editandoPlanId = plan.id;
    this.productForm.reset({
      nombre: plan.name,
      imagen: plan.imagen,
      alt: plan.alt,
      descripcion: plan.descripcion,
      descripcionCorta: plan.descripcionCorta,
      precio: String(plan.price),
      tieneDescuento: plan.tieneDescuento,
      textoBadge: plan.textoBadge
    });
    this.mensaje = '';
    this.mensajeEsError = false;
  }

  /** Valida el formulario y crea o actualiza el plan en la API. */
  guardarPlan(): void {
    const category = this.categoriaSeleccionada;
    if (!category) {
      this.mensaje = 'Selecciona una categoría válida.';
      this.mensajeEsError = true;
      return;
    }

    if (this.productForm.invalid) {
      this.productForm.markAllAsTouched();
      this.mensaje = 'Revisa los datos del plan y que el precio sea un entero positivo en CLP.';
      this.mensajeEsError = true;
      return;
    }

    const estabaEditando = this.editandoPlanId !== null;
    const datos = this.productForm.getRawValue();
    const price = Number(datos.precio);

    if (!Number.isSafeInteger(price) || price <= 0) {
      this.mensaje = 'Ingresa un precio entero positivo válido en CLP.';
      this.mensajeEsError = true;
      return;
    }

    const payload: PlanPayload = {
      category: category.slug,
      name: datos.nombre.trim(),
      price,
      suscriptores: this.planes.find((plan) => plan.id === this.editandoPlanId)?.suscriptores || 0,
      imagen: datos.imagen.trim(),
      alt: datos.alt.trim(),
      descripcion: datos.descripcion.trim(),
      descripcionCorta: datos.descripcionCorta.trim(),
      tieneDescuento: datos.tieneDescuento,
      textoBadge: datos.tieneDescuento ? datos.textoBadge.trim() : 'Sin descuento'
    };

    const request = this.editandoPlanId
      ? this.catalogService.actualizarPlan(this.editandoPlanId, payload)
      : this.catalogService.crearPlan(payload);

    request.subscribe({
      next: (savedPlan) => {
        this.planes = estabaEditando
          ? this.planes.map((plan) => plan.id === savedPlan.id ? savedPlan : plan)
          : [...this.planes, savedPlan];
        this.nuevoPlan();
        this.mensaje = estabaEditando
          ? 'Plan actualizado correctamente.'
          : 'Plan creado correctamente.';
        this.mensajeEsError = false;
        this.changeDetector.markForCheck();
      },
      error: () => {
        this.mensaje = 'No se pudo guardar el plan en JSON Server. Verifica la conexión con la API.';
        this.mensajeEsError = true;
        this.changeDetector.markForCheck();
      }
    });
  }

  eliminarPlan(plan: PlanApi): void {
    if (!window.confirm(`¿Eliminar el plan "${plan.name}"?`)) {
      return;
    }

    this.catalogService.eliminarPlan(plan.id).subscribe({
      next: () => {
        this.planes = this.planes.filter((item) => item.id !== plan.id);
        if (this.editandoPlanId === plan.id) {
          this.nuevoPlan();
        }
        this.mensaje = 'Plan eliminado del catálogo.';
        this.mensajeEsError = false;
        this.changeDetector.markForCheck();
      },
      error: () => {
        this.mensaje = 'No se pudo eliminar el plan de JSON Server. Verifica la conexión con la API.';
        this.mensajeEsError = true;
        this.changeDetector.markForCheck();
      }
    });
  }

  actualizarDescuento(): void {
    if (!this.productForm.controls.tieneDescuento.value) {
      this.productForm.controls.textoBadge.setValue('Sin descuento');
    } else if (this.productForm.controls.textoBadge.value === 'Sin descuento') {
      this.productForm.controls.textoBadge.setValue('');
    }
  }

  seleccionarImagen(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    input.value = '';

    if (!file) {
      return;
    }

    if (!file.type.startsWith('image/')) {
      this.mensaje = 'Selecciona un archivo de imagen válido.';
      this.mensajeEsError = true;
      return;
    }

    if (file.size > this.maxImageFileSize) {
      this.mensaje = 'La imagen debe pesar 8 MB o menos.';
      this.mensajeEsError = true;
      return;
    }

    const selectionToken = ++this.imageSelectionToken;
    const reader = new FileReader();

    reader.onload = () => {
      if (typeof reader.result !== 'string') {
        this.mensaje = 'No se pudo leer el archivo de imagen.';
        this.mensajeEsError = true;
        this.changeDetector.markForCheck();
        return;
      }

      const image = new Image();
      image.onload = () => {
        if (selectionToken !== this.imageSelectionToken) {
          return;
        }

        const scale = Math.min(
          1,
          this.maxImageDimension / Math.max(image.width, image.height)
        );
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(image.width * scale));
        canvas.height = Math.max(1, Math.round(image.height * scale));
        const context = canvas.getContext('2d');

        if (!context) {
          this.mensaje = 'No se pudo procesar la imagen seleccionada.';
          this.mensajeEsError = true;
          this.changeDetector.markForCheck();
          return;
        }

        context.fillStyle = '#ffffff';
        context.fillRect(0, 0, canvas.width, canvas.height);
        context.drawImage(image, 0, 0, canvas.width, canvas.height);

        try {
          const compressedImage = canvas.toDataURL('image/jpeg', 0.78);
          this.productForm.controls.imagen.setValue(compressedImage);
          this.productForm.controls.imagen.markAsDirty();
          this.productForm.controls.imagen.updateValueAndValidity();
          this.mensaje = 'Imagen cargada. Guarda el plan para conservar los cambios.';
          this.mensajeEsError = false;
          this.changeDetector.markForCheck();
        } catch {
          this.mensaje = 'No se pudo procesar la imagen. Intenta con otra más pequeña.';
          this.mensajeEsError = true;
          this.changeDetector.markForCheck();
        }
      };

      image.onerror = () => {
        this.mensaje = 'No se pudo abrir la imagen seleccionada.';
        this.mensajeEsError = true;
        this.changeDetector.markForCheck();
      };
      image.src = reader.result;
    };

    reader.onerror = () => {
      this.mensaje = 'No se pudo leer el archivo de imagen.';
      this.mensajeEsError = true;
      this.changeDetector.markForCheck();
    };
    reader.readAsDataURL(file);
  }

  private limpiarFormulario(): void {
    this.imageSelectionToken++;
    this.editando = false;
    this.editandoPlanId = null;
    this.productForm.reset({
      nombre: '',
      imagen: '',
      alt: '',
      descripcion: '',
      descripcionCorta: '',
      precio: '',
      tieneDescuento: false,
      textoBadge: 'Sin descuento'
    });
    this.mensaje = '';
    this.mensajeEsError = false;
  }

  private cargarCategorias(): void {
    this.categorias = this.catalogService.getCategories();
  }

  private cargarPlanes(): void {
    this.errorCargaPlanes = '';
    this.catalogService.obtenerPlanes().subscribe({
      next: (planes) => {
        this.planes = planes;
        this.changeDetector.markForCheck();
      },
      error: () => {
        this.errorCargaPlanes = 'No se pudieron cargar los planes. Verifica que JSON Server esté disponible.';
        this.changeDetector.markForCheck();
      }
    });
  }
}
