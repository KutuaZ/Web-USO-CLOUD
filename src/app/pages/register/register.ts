import { AfterViewInit, Component, ElementRef, OnDestroy, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common'; // Para *ngIf 
import { RouterLink } from '@angular/router';
import {
  AbstractControl,
  FormBuilder,
  ReactiveFormsModule,
  ValidationErrors,
  Validators
} from '@angular/forms';
import flatpickr from 'flatpickr';
import { Spanish } from 'flatpickr/dist/l10n/es';
import type { Instance } from 'flatpickr/dist/types/instance';

function validarEdad(control: AbstractControl): ValidationErrors | null {
  if (!control.value) {
    return null; // No hay valor, no se realiza la validación
  }

  const fecha = /^(\d{4})-(\d{2})-(\d{2})$/.exec(control.value);
  if (!fecha) {
    return { edadMinima: true };
  }

  const anioNacimiento = Number(fecha[1]);
  const mesNacimiento = Number(fecha[2]);
  const diaNacimiento = Number(fecha[3]);
  const diasDelMes = new Date(Date.UTC(anioNacimiento, mesNacimiento, 0)).getUTCDate();

  if (
    anioNacimiento < 1 ||
    mesNacimiento < 1 ||
    mesNacimiento > 12 ||
    diaNacimiento < 1 ||
    diaNacimiento > diasDelMes
  ) {
    return { edadMinima: true };
  }

  const hoy = new Date();

  let edad = hoy.getFullYear() - anioNacimiento;
  const cumpleanosPendiente =
    hoy.getMonth() + 1 < mesNacimiento ||
    (
hoy.getMonth() + 1 === mesNacimiento &&
hoy.getDate() < diaNacimiento
    );

  if (cumpleanosPendiente) {
    edad--;
  }

  return edad >= 13 ? null : { edadMinima: true };
}

interface RegisteredUser {
  username: string;
  nombreCompleto: string;
  fechaNacimiento: string;
  telefono: string;
  direccion: string;
  email: string;
  password: string;
  role?: 'cliente' | 'soporte' | 'admin';
}

@Component({
  selector: 'app-register',
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './register.html',
  styleUrl: './register.css'
})
export class Register implements AfterViewInit, OnDestroy {
  @ViewChild('fechaNacimiento') fechaNacimiento?: ElementRef<HTMLInputElement>;
  private calendario?: Instance;
  titulo = 'Registrar Cuenta';
  subtitulo = 'Por favor, completa el formulario para crear tu cuenta.';
  mostrarFuerzaPassword = false;

  registerForm;

  constructor(private formBuilder: FormBuilder) {
    this.registerForm = this.formBuilder.nonNullable.group(
      {
        username: ['', Validators.required],
        nombreCompleto: ['', Validators.required],
        fechaNacimiento: [
          '',
          [Validators.required, validarEdad]
        ],
        telefono: [
          '',
          [
            Validators.required,
            Validators.pattern(/^(\+56)?9\d{8}$/)
          ]
        ],
        direccion: [''],
        email: ['', [Validators.required, Validators.email]],
        password: [
          '',
          [
            Validators.required,
            Validators.minLength(6),
            Validators.maxLength(18),
            Validators.pattern(/^(?=.*[A-Z])(?=.*\d).+$/)
          ]
        ],
        confirmPassword: ['', Validators.required]
      },
      {
        validators: (form: AbstractControl) => {
          const password = form.get('password')?.value;
          const confirmPassword = form.get('confirmPassword')?.value;

          return password === confirmPassword
            ? null
            : { passwordsNoCoinciden: true };
        }
      }
    );
  }

  abrirCalendario(): void {
    this.calendario?.open();
  }

  ngAfterViewInit(): void {
    if (!this.fechaNacimiento) {
      return;
    }

    this.calendario = flatpickr(this.fechaNacimiento.nativeElement, {
      altInput: true,
      altInputClass: 'form-control date-input',
      altFormat: 'd/m/Y',
      dateFormat: 'Y-m-d',
      disableMobile: true,
      locale: Spanish,
      monthSelectorType: 'dropdown',
      maxDate: 'today',
      allowInput: false,
      onChange: (_selectedDates, dateText) => {
        this.registerForm.get('fechaNacimiento')?.setValue(dateText);
        this.registerForm.get('fechaNacimiento')?.markAsTouched();
      }
    });
  }

  ngOnDestroy(): void {
    this.calendario?.destroy();
  }

  onSubmit(): void {
    if (this.registerForm.invalid) {
      this.registerForm.markAllAsTouched();
      this.mensaje = 'Revisa los datos del formulario.';
      this.mensajeEsError = true;
      return;
    }

    const datos = this.registerForm.getRawValue();
    const usuario: RegisteredUser = {
      username: datos.username,
      nombreCompleto: datos.nombreCompleto,
      fechaNacimiento: datos.fechaNacimiento,
      telefono: datos.telefono,
      direccion: datos.direccion,
      email: datos.email,
      password: datos.password
    };

    let usuarios: RegisteredUser[] = [];
    const usuariosGuardados = localStorage.getItem('usuarios');

    if (usuariosGuardados) {
      usuarios = JSON.parse(usuariosGuardados) as RegisteredUser[];
    }

    const usuarioExistente = usuarios.some((item) =>
      item.username.toLowerCase() === usuario.username.toLowerCase() ||
      item.email.toLowerCase() === usuario.email.toLowerCase()
    );

    if (usuarioExistente) {
      this.mensaje = 'El nombre de usuario o el correo ya están registrados.';
      this.mensajeEsError = true;
      return;
    }

    usuarios.push(usuario);
    localStorage.setItem('usuarios', JSON.stringify(usuarios));
    localStorage.setItem('usoCloudUsername', usuario.username);
    localStorage.setItem('usoCloudRole', 'cliente');
    window.dispatchEvent(new Event('usoCloudSessionChanged'));

    this.registerForm.reset();
    this.mensaje = 'Usuario registrado correctamente.';
    this.mensajeEsError = false;
  }

  limpiarFormulario(): void {
    this.registerForm.reset();
    this.calendario?.clear();
    this.mensaje = '';
    this.mensajeEsError = false;
  }

  mensaje = '';
  mensajeEsError = false;
}
