import { AfterViewInit, Component, ElementRef, OnDestroy, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  AbstractControl,
  FormBuilder,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  ValidationErrors,
  Validators
} from '@angular/forms';
import {
  AccountRole,
  DemoAccountsService
} from '../../shared/services/demo-accounts.service';
import {
  PASSWORD_PATTERN,
  PHONE_PATTERN,
  validarEdad
} from '../../shared/validators/account.validators';
import flatpickr from 'flatpickr';
import { Spanish } from 'flatpickr/dist/l10n/es';
import type { Instance } from 'flatpickr/dist/types/instance';

interface ManagedAccount {
  username: string;
  nombreCompleto: string;
  fechaNacimiento: string;
  telefono: string;
  direccion: string;
  email: string;
  password: string;
  role?: AccountRole;
}

interface AccountFormControls {
  username: FormControl<string>;
  nombreCompleto: FormControl<string>;
  fechaNacimiento: FormControl<string>;
  telefono: FormControl<string>;
  direccion: FormControl<string>;
  email: FormControl<string>;
  password: FormControl<string>;
  confirmPassword: FormControl<string>;
  role: FormControl<AccountRole>;
}

interface StoredSubscription {
  name: string;
  price: string;
  category: string;
  description: string;
  startedAt: string;
  status: string;
}

function passwordsMatch(control: AbstractControl): ValidationErrors | null {
  const password = control.get('password')?.value;
  const confirmPassword = control.get('confirmPassword')?.value;

  if (!password && !confirmPassword) {
    return null;
  }

  return password === confirmPassword ? null : { passwordsNoCoinciden: true };
}

@Component({
  selector: 'app-admin-roles',
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './admin-roles.html',
  styleUrl: './admin-roles.css'
})
export class AdminRoles implements AfterViewInit, OnDestroy {
  @ViewChild('fechaNacimiento') fechaNacimientoInput?: ElementRef<HTMLInputElement>;
  private calendario?: Instance;

  cuentas: ManagedAccount[] = [];
  mensaje = '';
  mensajeEsError = false;
  editingUsername: string | null = null;
  usuarioActual = localStorage.getItem('usoCloudUsername') || '';
  accountForm: FormGroup<AccountFormControls>;
  readonly roles: { value: AccountRole; label: string }[] = [
    { value: 'cliente', label: 'Cliente' },
    { value: 'soporte', label: 'Soporte' },
    { value: 'admin', label: 'Administrador' }
  ];

  constructor(
    private formBuilder: FormBuilder,
    private demoAccounts: DemoAccountsService
  ) {
    this.accountForm = this.formBuilder.nonNullable.group({
      username: ['', [Validators.required, Validators.pattern(/\S/)]],
      nombreCompleto: ['', [Validators.required, Validators.pattern(/\S/)]],
      fechaNacimiento: ['', [Validators.required, validarEdad]],
      telefono: ['', [Validators.required, Validators.pattern(PHONE_PATTERN)]],
      direccion: [''],
      email: ['', [Validators.required, Validators.email]],
      password: ['', []],
      confirmPassword: ['', []],
      role: this.formBuilder.nonNullable.control<AccountRole>('cliente', Validators.required)
    }, { validators: passwordsMatch });

    this.establecerValidadoresPassword(true);
    this.cargarCuentas();
  }

  ngAfterViewInit(): void {
    if (!this.fechaNacimientoInput) {
      return;
    }

    this.calendario = flatpickr(this.fechaNacimientoInput.nativeElement, {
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
        this.accountForm.controls.fechaNacimiento.setValue(dateText);
        this.accountForm.controls.fechaNacimiento.markAsTouched();
      }
    });
  }

  ngOnDestroy(): void {
    this.calendario?.destroy();
  }

  abrirCalendario(): void {
    this.calendario?.open();
  }

  iniciarNuevaCuenta(): void {
    this.editingUsername = null;
    this.accountForm.reset({
      username: '',
      nombreCompleto: '',
      fechaNacimiento: '',
      telefono: '',
      direccion: '',
      email: '',
      password: '',
      confirmPassword: '',
      role: 'cliente'
    });
    this.calendario?.clear();
    this.establecerValidadoresPassword(true);
    this.mensaje = '';
    this.mensajeEsError = false;
  }

  editarCuenta(cuenta: ManagedAccount): void {
    this.editingUsername = cuenta.username;
    this.accountForm.reset({
      username: cuenta.username,
      nombreCompleto: cuenta.nombreCompleto || '',
      fechaNacimiento: cuenta.fechaNacimiento || '',
      telefono: cuenta.telefono || '',
      direccion: cuenta.direccion || '',
      email: cuenta.email,
      password: '',
      confirmPassword: '',
      role: cuenta.role || 'cliente'
    });
    if (cuenta.fechaNacimiento) {
      this.calendario?.setDate(cuenta.fechaNacimiento, false);
    } else {
      this.calendario?.clear();
    }
    this.establecerValidadoresPassword(false);
    this.mensaje = '';
    this.mensajeEsError = false;
  }

  cancelarEdicion(): void {
    this.iniciarNuevaCuenta();
  }

  guardarCuenta(): void {
    if (this.accountForm.invalid) {
      this.accountForm.markAllAsTouched();
      this.mensaje = 'Revisa los datos del formulario.';
      this.mensajeEsError = true;
      return;
    }

    const datos = this.accountForm.getRawValue();
    const username = datos.username.trim();
    const email = datos.email.trim().toLowerCase();
    const existing = this.editingUsername
      ? this.cuentas.find((cuenta) => cuenta.username === this.editingUsername)
      : undefined;

    if (this.editingUsername && !existing) {
      this.mensaje = 'No encontramos la cuenta que intentas editar. Recarga la página.';
      this.mensajeEsError = true;
      this.cargarCuentas();
      return;
    }

    if (this.identificadorEnUso(username, email, existing?.username)) {
      this.mensaje = 'El nombre de usuario o el correo ya pertenecen a otra cuenta.';
      this.mensajeEsError = true;
      return;
    }

    const selfAccount = existing?.username.toLowerCase() === this.usuarioActual.toLowerCase();
    const rolActual = existing?.role || 'cliente';
    const rolFinal = selfAccount && datos.role !== rolActual
      ? rolActual
      : datos.role;
    const cuenta: ManagedAccount = {
      username,
      nombreCompleto: datos.nombreCompleto.trim(),
      fechaNacimiento: datos.fechaNacimiento,
      telefono: datos.telefono.trim(),
      direccion: datos.direccion.trim(),
      email,
      password: datos.password || existing?.password || '',
      role: rolFinal
    };

    const cuentasGuardadas = this.leerCuentas();
    if (existing) {
      const index = cuentasGuardadas.findIndex((item) => item.username === existing.username);
      cuentasGuardadas[index] = cuenta;
      this.actualizarClaveSuscripciones(existing, cuenta);
    } else {
      cuentasGuardadas.push(cuenta);
    }

    localStorage.setItem('usuarios', JSON.stringify(cuentasGuardadas));
    this.cargarCuentas();

    if (selfAccount) {
      this.usuarioActual = cuenta.username;
      localStorage.setItem('usoCloudUsername', cuenta.username);
      window.dispatchEvent(new Event('usoCloudSessionChanged'));
    }

    this.iniciarNuevaCuenta();
    this.mensaje = existing ? 'Cuenta actualizada correctamente.' : 'Cuenta creada correctamente.';
    this.mensajeEsError = false;
  }

  eliminarCuenta(cuenta: ManagedAccount): void {
    if (cuenta.username.toLowerCase() === this.usuarioActual.toLowerCase()) {
      this.mensaje = 'No puedes eliminar la cuenta con la que iniciaste sesión.';
      this.mensajeEsError = true;
      return;
    }

    if (!window.confirm(`¿Eliminar la cuenta "${cuenta.username}"?`)) {
      return;
    }

    const cuentasGuardadas = this.leerCuentas().filter((item) =>
      item.username.toLowerCase() !== cuenta.username.toLowerCase()
    );
    localStorage.setItem('usuarios', JSON.stringify(cuentasGuardadas));
    this.eliminarSuscripciones(cuenta);
    this.cargarCuentas();
    this.mensaje = 'Cuenta eliminada correctamente.';
    this.mensajeEsError = false;
  }

  private cargarCuentas(): void {
    this.cuentas = this.leerCuentas().sort((a, b) =>
      a.username.localeCompare(b.username, 'es')
    );
  }

  private leerCuentas(): ManagedAccount[] {
    return JSON.parse(localStorage.getItem('usuarios') || '[]') as ManagedAccount[];
  }

  private identificadorEnUso(
    username: string,
    email: string,
    usernameOriginal?: string
  ): boolean {
    const normalizedUsername = username.toLowerCase();
    const normalizedEmail = email.toLowerCase();
    const registeredAccounts = this.leerCuentas();
    const usernameUsed = registeredAccounts.some((cuenta) =>
      cuenta.username.toLowerCase() !== usernameOriginal?.toLowerCase() &&
      cuenta.username.toLowerCase() === normalizedUsername
    );
    const emailUsed = registeredAccounts.some((cuenta) =>
      cuenta.username.toLowerCase() !== usernameOriginal?.toLowerCase() &&
      cuenta.email.trim().toLowerCase() === normalizedEmail
    );
    const usernameUsedByDemo = this.demoAccounts.getAccounts().some((cuenta) =>
      cuenta.username.toLowerCase() === normalizedUsername
    );
    const emailUsedByDemo = this.demoAccounts.getAccounts().some((cuenta) =>
      cuenta.email.toLowerCase() === normalizedEmail
    );

    return usernameUsed || emailUsed || usernameUsedByDemo || emailUsedByDemo;
  }

  private establecerValidadoresPassword(required: boolean): void {
    const validators = [
      Validators.minLength(6),
      Validators.maxLength(18),
      Validators.pattern(PASSWORD_PATTERN)
    ];

    if (required) {
      validators.unshift(Validators.required);
      this.accountForm.controls.confirmPassword.setValidators(Validators.required);
    } else {
      this.accountForm.controls.confirmPassword.clearValidators();
    }

    this.accountForm.controls.password.setValidators(validators);
    this.accountForm.controls.password.updateValueAndValidity({ emitEvent: false });
    this.accountForm.controls.confirmPassword.updateValueAndValidity({ emitEvent: false });
    this.accountForm.updateValueAndValidity({ emitEvent: false });
  }

  private actualizarClaveSuscripciones(
    original: ManagedAccount,
    actualizada: ManagedAccount
  ): void {
    const subscriptions = JSON.parse(
      localStorage.getItem('usoCloudSubscriptions') || '{}'
    ) as Record<string, StoredSubscription | StoredSubscription[]>;
    const destination = actualizada.email || actualizada.username;
    const moved: StoredSubscription[] = [];

    for (const key of [original.email, original.username]) {
      if (key !== destination && subscriptions[key]) {
        const values = subscriptions[key];
        moved.push(...(Array.isArray(values) ? values : [values]));
        delete subscriptions[key];
      }
    }

    if (moved.length > 0) {
      const existing = subscriptions[destination];
      const current = existing
        ? Array.isArray(existing)
          ? existing
          : [existing]
        : [];
      subscriptions[destination] = [...current, ...moved];
      localStorage.setItem('usoCloudSubscriptions', JSON.stringify(subscriptions));
    }
  }

  private eliminarSuscripciones(cuenta: ManagedAccount): void {
    const subscriptions = JSON.parse(
      localStorage.getItem('usoCloudSubscriptions') || '{}'
    ) as Record<string, StoredSubscription | StoredSubscription[]>;

    delete subscriptions[cuenta.email];
    delete subscriptions[cuenta.username];
    localStorage.setItem('usoCloudSubscriptions', JSON.stringify(subscriptions));
  }
}
