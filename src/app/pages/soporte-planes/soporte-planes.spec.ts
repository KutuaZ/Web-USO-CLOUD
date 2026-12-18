import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { CatalogService, CategoryConfig, PlanApi } from '../../shared/services/catalog.service';
import { SoportePlanes } from './soporte-planes';

describe('SoportePlanes Component', () => {
  let component: SoportePlanes;
  let fixture: ComponentFixture<SoportePlanes>;
  let catalogService: {
    getCategories: ReturnType<typeof vi.fn>;
    obtenerPlanes: ReturnType<typeof vi.fn>;
    crearPlan: ReturnType<typeof vi.fn>;
    actualizarPlan: ReturnType<typeof vi.fn>;
    eliminarPlan: ReturnType<typeof vi.fn>;
    formatPrice: ReturnType<typeof vi.fn>;
  };

  const categories: CategoryConfig[] = [{
    slug: 'vps',
    title: 'Servidores VPS',
    subtitle: 'Planes VPS',
    category: 'Servidores VPS',
    buttonText: 'Solicitar'
  }];

  beforeEach(async () => {
    catalogService = {
      getCategories: vi.fn(() => categories),
      obtenerPlanes: vi.fn(() => of([])),
      crearPlan: vi.fn(),
      actualizarPlan: vi.fn(),
      eliminarPlan: vi.fn(),
      formatPrice: vi.fn((price: number) => `$${price} /mes`)
    };

    await TestBed.configureTestingModule({
      imports: [SoportePlanes],
      providers: [{ provide: CatalogService, useValue: catalogService }]
    }).compileComponents();

    fixture = TestBed.createComponent(SoportePlanes);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => vi.unstubAllGlobals());

  it('accepts positive integer CLP prices and rejects decimals, zero, negatives, and empty values', () => {
    const priceControl = component.productForm.controls.precio;

    priceControl.setValue('5990');
    expect(priceControl.valid).toBe(true);

    for (const invalidPrice of ['5990.50', '0', '-1', '']) {
      priceControl.setValue(invalidPrice);
      expect(priceControl.invalid).toBe(true);
    }
  });

  it('sends an accepted integer price to the API as a number', () => {
    const savedPlan: PlanApi = {
      id: '13',
      category: 'vps',
      name: 'Plan de prueba',
      price: 5990,
      suscriptores: 0,
      imagen: 'img/plan.png',
      alt: 'Plan de prueba',
      descripcion: 'Descripción',
      descripcionCorta: 'Descripción corta',
      tieneDescuento: false,
      textoBadge: 'Sin descuento'
    };
    catalogService.crearPlan.mockReturnValue(of(savedPlan));
    component.productForm.setValue({
      nombre: 'Plan de prueba',
      imagen: 'img/plan.png',
      alt: 'Plan de prueba',
      descripcion: 'Descripción',
      descripcionCorta: 'Descripción corta',
      precio: '5990',
      tieneDescuento: false,
      textoBadge: 'Sin descuento'
    });

    component.guardarPlan();

    expect(catalogService.crearPlan).toHaveBeenCalledWith(
      expect.objectContaining({ price: 5990 })
    );
  });

  it('rejects unsupported and oversized image files', () => {
    const unsupportedImage = new File(['content'], 'document.txt', { type: 'text/plain' });
    component.seleccionarImagen({
      target: { files: [unsupportedImage], value: 'document.txt' }
    } as unknown as Event);

    expect(component.mensaje).toBe('Selecciona un archivo de imagen válido.');
    expect(component.mensajeEsError).toBe(true);

    const oversizedImage = new File(
      [new Uint8Array(8 * 1024 * 1024 + 1)],
      'large.png',
      { type: 'image/png' }
    );
    component.seleccionarImagen({
      target: { files: [oversizedImage], value: 'large.png' }
    } as unknown as Event);

    expect(component.mensaje).toBe('La imagen debe pesar 8 MB o menos.');
    expect(component.mensajeEsError).toBe(true);
  });

  it('accepts a supported image file for reading', () => {
    const readAsDataURL = vi.fn();
    class MockFileReader {
      result: string | ArrayBuffer | null = null;
      onload: ((this: FileReader, event: ProgressEvent<FileReader>) => unknown) | null = null;
      onerror: ((this: FileReader, event: ProgressEvent<FileReader>) => unknown) | null = null;

      readAsDataURL(file: Blob): void {
        readAsDataURL(file);
      }
    }
    vi.stubGlobal('FileReader', MockFileReader);

    const imageFile = new File(['image'], 'plan.png', { type: 'image/png' });
    component.seleccionarImagen({
      target: { files: [imageFile], value: 'plan.png' }
    } as unknown as Event);

    expect(readAsDataURL).toHaveBeenCalledWith(imageFile);
    expect(component.mensajeEsError).toBe(false);
  });
});
