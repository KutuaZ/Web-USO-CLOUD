import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ConversorDolarComponent } from './conversor-dolar';

describe('ConversorDolarComponent', () => {
  let fixture: ComponentFixture<ConversorDolarComponent>;
  let httpTesting: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ConversorDolarComponent],
      providers: [provideHttpClient(), provideHttpClientTesting()]
    }).compileComponents();

    fixture = TestBed.createComponent(ConversorDolarComponent);
    fixture.componentRef.setInput('precioClp', 15000);
    httpTesting = TestBed.inject(HttpTestingController);
    fixture.detectChanges();
  });

  afterEach(() => httpTesting.verify());

  it('converts the CLP price using the current dollar rate', async () => {
    fixture.nativeElement.querySelector('button').click();

    const request = httpTesting.expectOne('https://mindicador.cl/api/dolar');
    expect(request.request.method).toBe('GET');
    request.flush({ serie: [{ valor: 1000 }] });
    await fixture.whenStable();

    expect(fixture.nativeElement.textContent).toContain('$15.00 USD');
  });

  it('shows an error when the API has no valid exchange rate', async () => {
    fixture.nativeElement.querySelector('button').click();
    httpTesting.expectOne('https://mindicador.cl/api/dolar').flush({ serie: [] });
    await fixture.whenStable();

    expect(fixture.nativeElement.textContent).toContain('No se recibió un valor válido del dólar.');
  });

  it('clears the loading state when the request fails', async () => {
    fixture.nativeElement.querySelector('button').click();
    httpTesting.expectOne('https://mindicador.cl/api/dolar').error(new ProgressEvent('error'));
    await fixture.whenStable();

    expect(fixture.nativeElement.querySelector('button').disabled).toBe(false);
    expect(fixture.nativeElement.textContent).toContain('No se pudo consultar el valor del dólar.');
  });
});
