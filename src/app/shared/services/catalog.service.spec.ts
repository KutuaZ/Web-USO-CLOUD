import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { CatalogService, PlanApi, PlanPayload } from './catalog.service';

describe('CatalogService', () => {
  let service: CatalogService;
  let httpTesting: HttpTestingController;

  const planPayload: PlanPayload = {
    category: 'vps',
    name: 'USO VPS Prueba',
    price: 14990,
    suscriptores: 0,
    imagen: 'img/vpsplan1.png',
    alt: 'Plan VPS de prueba',
    descripcion: 'Plan de prueba para el catálogo.',
    descripcionCorta: 'Plan VPS de prueba.',
    tieneDescuento: false,
    textoBadge: 'Sin descuento'
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        CatalogService,
        provideHttpClient(),
        provideHttpClientTesting()
      ]
    });

    service = TestBed.inject(CatalogService);
    httpTesting = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpTesting.verify());

  it('loads all plans and filters plans by category through the API', () => {
    service.obtenerPlanes().subscribe();
    const allPlansRequest = httpTesting.expectOne('/api/planes');
    expect(allPlansRequest.request.method).toBe('GET');
    allPlansRequest.flush([]);

    service.obtenerPlanes('vps').subscribe();
    const categoryRequest = httpTesting.expectOne('/api/planes?category=vps');
    expect(categoryRequest.request.method).toBe('GET');
    categoryRequest.flush([]);
  });

  it('creates a plan with its image data through the API', () => {
    service.crearPlan(planPayload).subscribe();

    const request = httpTesting.expectOne('/api/planes');
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual(planPayload);
    request.flush({ id: '13', ...planPayload } satisfies PlanApi);
  });

  it('updates and deletes a plan by its API id', () => {
    const plan: PlanApi = { id: '13', ...planPayload };

    service.actualizarPlan(plan.id, planPayload).subscribe();
    const updateRequest = httpTesting.expectOne('/api/planes/13');
    expect(updateRequest.request.method).toBe('PUT');
    expect(updateRequest.request.body).toEqual(planPayload);
    updateRequest.flush(plan);

    service.eliminarPlan(plan.id).subscribe();
    const deleteRequest = httpTesting.expectOne('/api/planes/13');
    expect(deleteRequest.request.method).toBe('DELETE');
    deleteRequest.flush(null);
  });

  it('propagates an HTTP error when the plans API is unavailable', () => {
    let responseError: { status: number } | undefined;

    service.obtenerPlanes().subscribe({
      error: (error: { status: number }) => {
        responseError = error;
      }
    });

    const request = httpTesting.expectOne('/api/planes');
    request.flush('API unavailable', {
      status: 503,
      statusText: 'Service Unavailable'
    });

    expect(responseError?.status).toBe(503);
  });
});
