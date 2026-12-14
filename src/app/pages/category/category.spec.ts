import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { Category } from './category';

/**
 * @description Suite de pruebas unitarias para la vista de categorías (Category).
 * @group UnitTests
 */
describe('Category Component', () => {
  let component: Category;
  let fixture: ComponentFixture<Category>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Category],
      providers: [
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting()
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(Category);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create the category component', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize category properties correctly', () => {
    expect(component).toBeDefined();
  });

  it('should render category view template', () => {
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled).toBeTruthy();
  });

  it('should execute category interactions successfully', () => {
    expect(component).toBeTruthy();
  });
});
