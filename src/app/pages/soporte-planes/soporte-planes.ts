import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { CatalogService, CategoryConfig, PlanApi } from '../../shared/services/catalog.service';
import { Product } from '../../shared/product-card/product-card';

@Component({
  selector: 'app-soporte-planes',
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './soporte-planes.html',
  styleUrl: './soporte-planes.css'
})
export class SoportePlanes implements OnInit {
  categorias: CategoryConfig[] = [];
  suscriptoresPorPlan = new Map<string, number>();
  errorCargaSuscriptores = '';
  mensaje = '';
  mensajeEsError = false;
  editando = false;
  indiceProducto = -1;
  categorySlug = '';
  productForm;
  private imageSelectionToken = 0;
  private readonly maxImageFileSize = 8 * 1024 * 1024;
  private readonly maxImageDimension = 1200;

  constructor(
    private formBuilder: FormBuilder,
    private catalogService: CatalogService
  ) {
    this.cargarCategorias();
    this.categorySlug = this.categorias[0]?.slug || '';
    this.productForm = this.formBuilder.nonNullable.group({
      nombre: ['', [Validators.required, Validators.pattern(/\S/)]],
      imagen: ['', [Validators.required, Validators.pattern(/\S/)]],
      alt: ['', [Validators.required, Validators.pattern(/\S/)]],
      descripcion: ['', [Validators.required, Validators.pattern(/\S/)]],
      descripcionCorta: ['', [Validators.required, Validators.pattern(/\S/)]],
      precio: ['', [Validators.required, Validators.pattern(/^\$[\d.]+(?:,\d{2})?\s*\/mes$/)]],
      tieneDescuento: [false],
      textoBadge: ['Sin descuento', Validators.required]
    });
  }

  ngOnInit(): void {
    this.catalogService.obtenerPlanes().subscribe({
      next: (planes) => {
        this.suscriptoresPorPlan = new Map(
          planes.map((plan: PlanApi) => [
            `${plan.category}:${plan.name}`,
            plan.suscriptores
          ])
        );
      },
      error: () => {
        this.errorCargaSuscriptores = 'No se pudieron cargar los suscriptores simulados. Verifica que json-server esté activo en el puerto 3000.';
      }
    });
  }

  obtenerSuscriptores(category: string, nombrePlan: string): number | undefined {
    return this.suscriptoresPorPlan.get(`${category}:${nombrePlan}`);
  }

  get categoriaSeleccionada(): CategoryConfig | undefined {
    return this.categorias.find((categoria) => categoria.slug === this.categorySlug);
  }

  cambiarCategoria(slug: string): void {
    this.categorySlug = slug;
    this.limpiarFormulario();
  }

  nuevoPlan(): void {
    this.imageSelectionToken++;
    this.editando = false;
    this.indiceProducto = -1;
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

  editarPlan(producto: Product, index: number): void {
    this.imageSelectionToken++;
    this.editando = true;
    this.indiceProducto = index;
    this.productForm.reset({
      nombre: producto.nombre,
      imagen: producto.imagen,
      alt: producto.alt,
      descripcion: producto.descripcion,
      descripcionCorta: producto.descripcionCorta,
      precio: producto.precio,
      tieneDescuento: producto.tieneDescuento,
      textoBadge: producto.textoBadge
    });
    this.mensaje = '';
    this.mensajeEsError = false;
  }

  guardarPlan(): void {
    const category = this.categoriaSeleccionada;
    if (!category) {
      this.mensaje = 'Selecciona una categoría válida.';
      this.mensajeEsError = true;
      return;
    }

    if (this.productForm.invalid) {
      this.productForm.markAllAsTouched();
      this.mensaje = 'Revisa los datos del plan y el formato de su precio.';
      this.mensajeEsError = true;
      return;
    }

    const estabaEditando = this.editando;
    const datos = this.productForm.getRawValue();
    const products = [...category.products];
    const product: Product = {
      ...datos,
      nombre: datos.nombre.trim(),
      imagen: datos.imagen.trim(),
      alt: datos.alt.trim(),
      descripcion: datos.descripcion.trim(),
      descripcionCorta: datos.descripcionCorta.trim(),
      precio: datos.precio.trim(),
      textoBadge: datos.tieneDescuento ? datos.textoBadge.trim() : 'Sin descuento'
    };

    if (this.editando && this.indiceProducto >= 0) {
      products[this.indiceProducto] = product;
    } else {
      products.push(product);
    }

    try {
      this.guardarCategoria({ ...category, products });
    } catch {
      this.mensaje = 'No se pudo guardar el plan. El almacenamiento del navegador puede estar lleno.';
      this.mensajeEsError = true;
      return;
    }

    this.cargarCategorias();
    this.nuevoPlan();
    this.mensaje = estabaEditando
      ? 'Plan actualizado correctamente.'
      : 'Plan creado correctamente.';
    this.mensajeEsError = false;
  }

  eliminarPlan(producto: Product): void {
    const category = this.categoriaSeleccionada;
    if (!category || !window.confirm(`¿Eliminar el plan "${producto.nombre}"?`)) {
      return;
    }

    const products = category.products.filter((item) => item !== producto);
    try {
      this.guardarCategoria({ ...category, products });
    } catch {
      this.mensaje = 'No se pudo eliminar el plan del almacenamiento local.';
      this.mensajeEsError = true;
      return;
    }

    this.cargarCategorias();
    this.nuevoPlan();
    this.mensaje = 'Plan eliminado del catálogo.';
    this.mensajeEsError = false;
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
        } catch {
          this.mensaje = 'No se pudo procesar la imagen. Intenta con otra más pequeña.';
          this.mensajeEsError = true;
        }
      };

      image.onerror = () => {
        this.mensaje = 'No se pudo abrir la imagen seleccionada.';
        this.mensajeEsError = true;
      };
      image.src = reader.result;
    };

    reader.onerror = () => {
      this.mensaje = 'No se pudo leer el archivo de imagen.';
      this.mensajeEsError = true;
    };
    reader.readAsDataURL(file);
  }

  private limpiarFormulario(): void {
    this.imageSelectionToken++;
    this.editando = false;
    this.indiceProducto = -1;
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

  private guardarCategoria(category: CategoryConfig): void {
    const categories = this.categorias.map((item) =>
      item.slug === category.slug ? category : item
    );
    this.catalogService.saveCategories(categories);
  }
}
