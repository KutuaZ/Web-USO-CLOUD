import { ChangeDetectorRef, Component, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  AbstractControl,
  FormBuilder,
  ReactiveFormsModule,
  ValidationErrors,
  Validators
} from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Router } from '@angular/router';

interface RecoveryUser {
  username: string;
  email: string;
  password: string;
  role?: 'cliente' | 'soporte' | 'admin';
}

function passwordsMatch(control: AbstractControl): ValidationErrors | null {
  const password = control.get('nuevaPassword')?.value;
  const confirmPassword = control.get('confirmarPassword')?.value;

  if (!password || !confirmPassword) {
    return null;
  }

  return password === confirmPassword ? null : { passwordsNoCoinciden: true };
}

function passwordFormat(control: AbstractControl): ValidationErrors | null {
  if (!control.value) {
    return null;
  }

  return /^(?=.*[A-Z])(?=.*\d).+$/.test(control.value)
    ? null
    : { passwordFormat: true };
}

@Component({
  selector: 'app-recuperar',
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './recuperar.html',
  styleUrl: './recuperar.css'
})
export class Recuperar implements OnDestroy {
  private timerId?: number;
  private codigoVenceEn = 0;
  private cuentaRecuperacion?: RecoveryUser;

  digitInputs = ['', '', '', '', '', ''];
  codigo = '';
  mensaje = '';
  mensajeEsError = false;
  tiempoRestante = '';
  codigoExpirado = false;

  // Controla qué paso del formulario se ve en pantalla (1, 2 o 3)
  pasoActual = 1;
  mostrarFuerzaPassword = false;

  correoForm;
  codigoForm;
  passwordForm;

  constructor(
    private formBuilder: FormBuilder,
    private changeDetector: ChangeDetectorRef,
    private router: Router
  ) {
    this.correoForm = this.formBuilder.nonNullable.group({
      correo: ['', [Validators.required, Validators.email]]
    });

    this.codigoForm = this.formBuilder.nonNullable.group({
      codigo: ['', [Validators.required, Validators.pattern(/^\d{6}$/)]]
    });

    this.passwordForm = this.formBuilder.nonNullable.group(
      {
        nuevaPassword: [
          '',
          [
            Validators.required,
            Validators.minLength(6),
            Validators.maxLength(18),
            passwordFormat
          ]
        ],
        confirmarPassword: ['', Validators.required]
      },
      { validators: passwordsMatch }
    );
  }

  irAPaso(paso: number) {
    this.pasoActual = paso;
  }

  enviarCodigo(): void {
    if (this.correoForm.invalid) {
      this.correoForm.markAllAsTouched();
      return;
    }

    const correo = this.correoForm.controls.correo.value.trim().toLowerCase();
    const demoAccounts: RecoveryUser[] = [
      { username: 'cliente', email: 'cliente@usocloud.demo', password: 'Cliente123!', role: 'cliente' },
      { username: 'soporte', email: 'soporte@usocloud.demo', password: 'Soporte123!', role: 'soporte' },
      { username: 'admin', email: 'admin@usocloud.demo', password: 'Admin123!', role: 'admin' }
    ];
    const registrados = JSON.parse(localStorage.getItem('usuarios') || '[]') as RecoveryUser[];
    const cuentas = [...demoAccounts, ...registrados];

    this.cuentaRecuperacion = cuentas.find((cuenta) =>
      cuenta.email.toLowerCase() === correo
    );

    if (!this.cuentaRecuperacion) {
      this.mensaje = 'No encontramos una cuenta registrada con ese correo.';
      this.mensajeEsError = true;
      return;
    }

    this.codigoVenceEn = Date.now() + 120000;
    this.codigoExpirado = false;
    this.codigoForm.reset();
    this.digitInputs = ['', '', '', '', '', ''];
    this.mensaje = 'Código enviado. Esta simulación acepta cualquier código de 6 dígitos.';
    this.mensajeEsError = false;
    this.iniciarTemporizador();
    this.irAPaso(2);
  }

  manejarTecla(event: KeyboardEvent, index: number): void {
    if (/^\d$/.test(event.key)) {
      event.preventDefault();

      const input = document.getElementById(`otp-${index}`) as HTMLInputElement | null;
      if (input) {
        input.value = event.key;
      }

      this.sincronizarCodigo();
      if (index < 5) {
        document.getElementById(`otp-${index + 1}`)?.focus();
      }
      return;
    }

    if (event.key === 'Backspace') {
      event.preventDefault();

      const input = document.getElementById(`otp-${index}`) as HTMLInputElement | null;
      if (input?.value) {
        input.value = '';
        this.sincronizarCodigo();
        return;
      }

      if (index > 0) {
        const anterior = document.getElementById(`otp-${index - 1}`) as HTMLInputElement | null;
        if (anterior) {
          anterior.value = '';
          anterior.focus();
          this.sincronizarCodigo();
        }
      }
      return;
    }

    if (event.key === 'ArrowLeft' && index > 0) {
      event.preventDefault();
      document.getElementById(`otp-${index - 1}`)?.focus();
    }

    if (event.key === 'ArrowRight' && index < 5) {
      event.preventDefault();
      document.getElementById(`otp-${index + 1}`)?.focus();
    }
  }

  pegarCodigo(event: ClipboardEvent): void {
    event.preventDefault();
    const digits = event.clipboardData?.getData('text').replace(/\D/g, '').slice(0, 6) || '';

    for (let index = 0; index < 6; index++) {
      const input = document.getElementById(`otp-${index}`) as HTMLInputElement | null;
      if (input) {
        input.value = digits[index] || '';
      }
    }

    this.sincronizarCodigo();
  }

  private sincronizarCodigo(): void {
    let codigo = '';

    for (let index = 0; index < 6; index++) {
      const input = document.getElementById(`otp-${index}`) as HTMLInputElement | null;
      codigo += input?.value || '';
    }

    this.codigoForm.controls.codigo.setValue(codigo);
  }

  verificarCodigo(): void {
    this.sincronizarCodigo();
    const codigoCompleto = this.codigoForm.controls.codigo.value;

    this.codigoForm.controls.codigo.setValue(codigoCompleto);

    if (!this.codigoVenceEn || Date.now() >= this.codigoVenceEn) {
      this.codigoExpirado = true;
      this.mensaje = 'El código ha vencido. Solicita uno nuevo para continuar.';
      this.mensajeEsError = true;
      this.changeDetector.markForCheck();
      return;
    }

    const codigoValido = /^\d{6}$/.test(codigoCompleto);
    if (!codigoValido) {
      this.codigoForm.markAllAsTouched();
      this.mensaje = 'El código debe tener 6 dígitos.';
      this.mensajeEsError = true;
      this.changeDetector.markForCheck();
      return;
    }

    window.clearInterval(this.timerId);
    this.mensaje = 'Código aceptado. Ahora crea tu nueva contraseña.';
    this.mensajeEsError = false;
    this.irAPaso(3);
    this.changeDetector.markForCheck();
  }

  solicitarNuevoCodigo(): void {
    window.clearInterval(this.timerId);
    this.timerId = undefined;
    this.codigoVenceEn = 0;
    this.codigoExpirado = false;
    this.codigoForm.reset();
    this.digitInputs = ['', '', '', '', '', ''];
    this.mensaje = '';
    this.mensajeEsError = false;
    this.irAPaso(1);
  }

  cambiarPassword(): void {
    if (this.passwordForm.invalid) {
      this.passwordForm.markAllAsTouched();
      this.mensaje = 'Revisa los requisitos de la nueva contraseña.';
      this.mensajeEsError = true;
      return;
    }

    if (!this.cuentaRecuperacion) {
      return;
    }

    const registrados = JSON.parse(localStorage.getItem('usuarios') || '[]') as RecoveryUser[];
    const accountIndex = registrados.findIndex((account) =>
      account.email.toLowerCase() === this.cuentaRecuperacion?.email.toLowerCase()
    );

    const nuevaPassword = this.passwordForm.controls.nuevaPassword.value;

    if (accountIndex >= 0) {
      registrados[accountIndex].password = nuevaPassword;
    } else {
      registrados.push({
        ...this.cuentaRecuperacion,
        password: nuevaPassword
      });
    }

    localStorage.setItem('usuarios', JSON.stringify(registrados));
    this.passwordForm.reset();
    this.digitInputs = ['', '', '', '', '', ''];
    this.codigoForm.reset();
    void this.router.navigate(['/login']);
  }

  private iniciarTemporizador(): void {
    window.clearInterval(this.timerId);

    const actualizarTiempo = () => {
      const remaining = Math.max(0, this.codigoVenceEn - Date.now());
      const seconds = Math.ceil(remaining / 1000);
      this.tiempoRestante =
        `Tiempo restante: ${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
      this.changeDetector.markForCheck();

      if (remaining === 0) {
        window.clearInterval(this.timerId);
        this.codigoExpirado = true;
        this.tiempoRestante = 'El código ha vencido.';
        this.changeDetector.markForCheck();
      }
    };

    actualizarTiempo();
    this.timerId = window.setInterval(() => {
      actualizarTiempo();
    }, 250);
  }

  ngOnDestroy(): void {
    window.clearInterval(this.timerId);
  }
}