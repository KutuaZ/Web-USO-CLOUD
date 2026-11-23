import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Register } from './register';

describe('Register', () => {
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

  it('should create', () => {
    expect(component).toBeTruthy();
  });


// Validación de edad mínima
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

// Validación de contraseñas que no coinciden
  it('rechaza contraseñas que no coinciden', () => {
    component.registerForm.get('password')?.setValue('Clave123');
    component.registerForm.get('confirmPassword')?.setValue('OtraClave123');

    expect(component.registerForm.hasError('passwordsNoCoinciden')).toBe(true);
  });
});
