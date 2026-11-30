import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SoporteUsuarios } from './soporte-usuarios';

/**
 * @description Archivo de pruebas predeterminado para el componente SoporteUsuarios.
 * @group Components
 */
describe('SoporteUsuarios', () => {
  let component: SoporteUsuarios;
  let fixture: ComponentFixture<SoporteUsuarios>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SoporteUsuarios]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SoporteUsuarios);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

