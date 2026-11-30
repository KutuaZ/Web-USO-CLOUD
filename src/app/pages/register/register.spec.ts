import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Register } from './register';

/**
 * @description Suite de pruebas unitarias para el componente de registro (Register).
 * Valida la creación, la edad mínima, la coincidencia de contraseñas y la inicialización del formulario.
 * @group UnitTests
 */
describe('Register Component', () => {
  let component: Register;
  let fixture: ComponentFixture<Register>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Register],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(Register);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  /**
   * @description Verifica que el componente Register se cree correctamente.
   */
  it('should create', () => {
    expect(component).toBeTruthy();
  });

  /**
   * @description Valida que el formulario rechace fechas de nacimiento correspondientes a menores de 13 años.
   */
  it('rechaza una fecha de nacimiento menor de 13 años', () => {
    const hoy = new Date();
    const fechaMenor = new Date(
      hoy.getFullYear() - 10,
      hoy.getMonth(),
      hoy.getDate()
    );
    const fechaTexto = [
      fechaMenor.getFullYear(),
      String(fechaMenor.getMonth() + 1).padStart(2, '0'),
      String(fechaMenor.getDate()).padStart(2, '0')
    ].join('-');

    component.registerForm.get('fechaNacimiento')?.setValue(fechaTexto);

    expect(
      component.registerForm.get('fechaNacimiento')?.hasError('edadMinima')
    ).toBe(true);
  });

  /**
   * @description Valida que el formulario detecte un error cuando las contraseñas ingresadas no coinciden.
   */
  it('rechaza contraseñas que no coinciden', () => {
    component.registerForm.get('password')?.setValue('Clave123');
    component.registerForm.get('confirmPassword')?.setValue('OtraClave123');

    expect(component.registerForm.hasError('passwordsNoCoinciden')).toBe(true);
  });

  /**
   * @description Cuarta prueba estándar: Verifica la correcta inicialización y estado inicial del formulario.
   */
  it('inicializa los controles del formulario de registro correctamente', () => {
    expect(component.registerForm.get('email')).toBeTruthy();
    expect(component.registerForm.get('password')).toBeTruthy();
    expect(component.registerForm.get('confirmPassword')).toBeTruthy();
  });
});

