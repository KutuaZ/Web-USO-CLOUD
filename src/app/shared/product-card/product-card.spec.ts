import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { ProductCard } from './product-card';

describe('ProductCard', () => {
  let component: ProductCard;
  let fixture: ComponentFixture<ProductCard>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProductCard],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(ProductCard);
    component = fixture.componentInstance;

    // Asignar los inputs requeridos para evitar el error de undefined
    component.product = {
      nombre: 'Test',
      imagen: 'assets/test.jpg',
      alt: 'Test',
      descripcion: 'Desc',
      descripcionCorta: 'Desc corta',
      precio: '$0',
      tieneDescuento: false,
      textoBadge: ''
    };
    component.category = 'Cloud';
    component.categorySlug = 'cloud';

    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
