import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormBuilder,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';
import { RouterLink } from '@angular/router';
import {
  DemoAccount,
  DemoAccountsService
} from '../../shared/services/demo-accounts.service';
import { PHONE_PATTERN } from '../../shared/validators/account.validators';

interface ProfileAccount {
  username: string;
  email: string;
  password: string;
  role?: string;
  nombreCompleto?: string;
  fechaNacimiento?: string;
  telefono?: string;
  direccion?: string;
}

interface ProfileSubscription {
  name: string;
  category: string;
  price: string;
  status: string;
}

interface ProfileFormControls {
  nombreCompleto: FormControl<string>;
  direccion: FormControl<string>;
  email: FormControl<string>;
  telefono: FormControl<string>;
  passwordActual: FormControl<string>;
  codigoCorreo: FormControl<string>;
  codigoTelefono: FormControl<string>;
}

type EditableProfileField = 'nombreCompleto' | 'direccion' | 'email' | 'telefono';

@Component({
  selector: 'app-perfil',
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './perfil.html',
  styleUrl: './perfil.css'
})
export class Perfil {
  username = localStorage.getItem('usoCloudUsername') || '';
  email = '';
  rol = localStorage.getItem('usoCloudRole') || 'cliente';
  nombreCompleto = '';
  fechaNacimiento = '';
  telefono = '';
  direccion = '';
  mensaje = '';
  mensajeEsError = false;
  codigoCorreoGenerado = '';
  codigoTelefonoGenerado = '';
  campoEnEdicion: EditableProfileField | null = null;
  profileForm: FormGroup<ProfileFormControls>;
  usuarioActual?: ProfileAccount;

  serviciosActivos: {
    nombre: string;
    categoria: string;
    precio: string;
    estado: string;
  }[] = [];

  private correoOriginal = '';
  private telefonoOriginal = '';
  private codigoCorreoVenceEn = 0;
  private codigoTelefonoVenceEn = 0;

  constructor(
    private formBuilder: FormBuilder,
    private demoAccounts: DemoAccountsService
  ) {
    const usuarios = JSON.parse(localStorage.getItem('usuarios') || '[]') as ProfileAccount[];
    const usuarioRegistrado = usuarios.find((item) =>
      item.username.toLowerCase() === this.username.toLowerCase()
    );
    const cuentaDemo: DemoAccount | undefined = usuarioRegistrado
      ? undefined
      : this.demoAccounts.getByUsername(this.username);

    this.usuarioActual = usuarioRegistrado || cuentaDemo;

    if (this.usuarioActual) {
      this.username = this.usuarioActual.username;
      this.email = this.usuarioActual.email;
      this.rol = this.usuarioActual.role || this.rol;
      this.nombreCompleto = this.usuarioActual.nombreCompleto || this.username;
      this.fechaNacimiento = this.usuarioActual.fechaNacimiento || '';
      this.telefono = this.usuarioActual.telefono || '';
      this.direccion = this.usuarioActual.direccion || '';
    }

    this.correoOriginal = this.email;
    this.telefonoOriginal = this.telefono;
    this.profileForm = this.formBuilder.nonNullable.group({
      nombreCompleto: [
        this.nombreCompleto,
        [Validators.required, Validators.pattern(/\S/)]
      ],
      direccion: [this.direccion],
      email: [this.email, [Validators.required, Validators.email]],
      telefono: [this.telefono, Validators.pattern(PHONE_PATTERN)],
      passwordActual: [''],
      codigoCorreo: ['', Validators.pattern(/^\d{6}$/)],
      codigoTelefono: ['', Validators.pattern(/^\d{6}$/)]
    });

    const subscriptions = JSON.parse(
      localStorage.getItem('usoCloudSubscriptions') || '{}'
    ) as Record<string, ProfileSubscription | ProfileSubscription[]>;
    const storedSubscriptions =
      subscriptions[this.email] || subscriptions[this.username];
    const accountSubscriptions = Array.isArray(storedSubscriptions)
      ? storedSubscriptions
      : storedSubscriptions
        ? [storedSubscriptions]
        : [];

    this.serviciosActivos = accountSubscriptions.map((subscription) => ({
      nombre: subscription.name,
      categoria: subscription.category,
      precio: subscription.price,
      estado: subscription.status
    }));
  }

  get emailModificado(): boolean {
    return this.normalizarCorreo(this.profileForm.controls.email.value) !==
      this.normalizarCorreo(this.correoOriginal);
  }

  get telefonoModificado(): boolean {
    return this.profileForm.controls.telefono.value.trim() !== this.telefonoOriginal.trim();
  }

  get nombreCompletoModificado(): boolean {
    return this.profileForm.controls.nombreCompleto.value.trim() !== this.nombreCompleto.trim();
  }

  editarCampo(campo: EditableProfileField): void {
    if (this.campoEnEdicion) {
      return;
    }

    this.campoEnEdicion = campo;
    this.mensaje = '';
    this.mensajeEsError = false;
  }

  cancelarEdicion(): void {
    this.profileForm.reset({
      nombreCompleto: this.nombreCompleto,
      direccion: this.direccion,
      email: this.email,
      telefono: this.telefono,
      passwordActual: '',
      codigoCorreo: '',
      codigoTelefono: ''
    });
    this.codigoCorreoGenerado = '';
    this.codigoTelefonoGenerado = '';
    this.codigoCorreoVenceEn = 0;
    this.codigoTelefonoVenceEn = 0;
    this.campoEnEdicion = null;
    this.mensaje = '';
    this.mensajeEsError = false;
  }

  invalidarCodigoCorreo(): void {
    this.codigoCorreoGenerado = '';
    this.codigoCorreoVenceEn = 0;
    this.profileForm.controls.codigoCorreo.setValue('');
    this.mensaje = '';
    this.mensajeEsError = false;
  }

  invalidarCodigoTelefono(): void {
    this.codigoTelefonoGenerado = '';
    this.codigoTelefonoVenceEn = 0;
    this.profileForm.controls.codigoTelefono.setValue('');
    this.mensaje = '';
    this.mensajeEsError = false;
  }

  solicitarCodigoCorreo(): void {
    const correo = this.profileForm.controls.email;
    correo.markAsTouched();

    if (!this.emailModificado || correo.invalid) {
      return;
    }

    if (this.correoYaRegistrado(correo.value)) {
      this.mensaje = 'Ese correo ya está asociado a otra cuenta.';
      this.mensajeEsError = true;
      return;
    }

    if (!this.validarPasswordActual()) {
      this.mensaje = 'Ingresa tu contraseña actual correcta para cambiar el correo.';
      this.mensajeEsError = true;
      return;
    }

    this.codigoCorreoGenerado = this.generarCodigo();
    this.codigoCorreoVenceEn = Date.now() + 120000;
    this.profileForm.controls.codigoCorreo.setValue('');
    this.mensaje = 'Simulación de correo: usa el código mostrado para confirmar el nuevo correo.';
    this.mensajeEsError = false;
  }

  solicitarCodigoTelefono(): void {
    const telefono = this.profileForm.controls.telefono;
    telefono.markAsTouched();

    if (!this.telefonoModificado || !telefono.value.trim() || telefono.invalid) {
      this.mensaje = 'Ingresa un teléfono válido antes de solicitar el código.';
      this.mensajeEsError = true;
      return;
    }

    this.codigoTelefonoGenerado = this.generarCodigo();
    this.codigoTelefonoVenceEn = Date.now() + 120000;
    this.profileForm.controls.codigoTelefono.setValue('');
    this.mensaje = 'Simulación de SMS: usa el código mostrado para confirmar el nuevo teléfono.';
    this.mensajeEsError = false;
  }

  guardarCambios(): void {
    if (!this.usuarioActual) {
      this.mensaje = 'Inicia sesión para modificar tu perfil.';
      this.mensajeEsError = true;
      return;
    }

    if (this.profileForm.invalid) {
      this.profileForm.markAllAsTouched();
      this.mensaje = 'Revisa los datos del formulario.';
      this.mensajeEsError = true;
      return;
    }

    const datos = this.profileForm.getRawValue();
    const emailModificado = this.emailModificado;
    const telefonoModificado = this.telefonoModificado;

    if (emailModificado) {
      if (!this.validarPasswordActual()) {
        this.mensaje = 'Ingresa tu contraseña actual correcta para cambiar el correo.';
        this.mensajeEsError = true;
        return;
      }

      if (this.correoYaRegistrado(datos.email)) {
        this.mensaje = 'Ese correo ya está asociado a otra cuenta.';
        this.mensajeEsError = true;
        return;
      }

      if (!this.validarCodigo(
        this.codigoCorreoGenerado,
        this.codigoCorreoVenceEn,
        datos.codigoCorreo,
        'correo'
      )) {
        return;
      }
    }

    if (telefonoModificado) {
      if (!datos.telefono.trim()) {
        this.mensaje = 'El teléfono no puede quedar vacío al cambiarlo.';
        this.mensajeEsError = true;
        return;
      }

      if (!this.validarCodigo(
        this.codigoTelefonoGenerado,
        this.codigoTelefonoVenceEn,
        datos.codigoTelefono,
        'teléfono'
      )) {
        return;
      }
    }

    const cambios = {
      nombreCompleto: datos.nombreCompleto.trim(),
      direccion: datos.direccion.trim(),
      email: emailModificado ? datos.email.trim().toLowerCase() : this.email,
      telefono: datos.telefono.trim()
    };

    const usuarios = JSON.parse(localStorage.getItem('usuarios') || '[]') as ProfileAccount[];
    const indiceUsuario = usuarios.findIndex((usuario) =>
      usuario.username.toLowerCase() === this.username.toLowerCase()
    );

    if (indiceUsuario >= 0) {
      usuarios[indiceUsuario] = {
        ...usuarios[indiceUsuario],
        ...cambios
      };
      localStorage.setItem('usuarios', JSON.stringify(usuarios));
    } else {
      this.demoAccounts.saveProfile(this.username, cambios);
    }

    this.actualizarClaveSuscripciones(this.email, cambios.email);
    this.nombreCompleto = cambios.nombreCompleto;
    this.email = cambios.email;
    this.telefono = cambios.telefono;
    this.direccion = cambios.direccion;
    this.correoOriginal = cambios.email;
    this.telefonoOriginal = cambios.telefono;
    this.profileForm.reset({
      nombreCompleto: this.nombreCompleto,
      direccion: this.direccion,
      email: this.email,
      telefono: this.telefono,
      passwordActual: '',
      codigoCorreo: '',
      codigoTelefono: ''
    });
    this.codigoCorreoGenerado = '';
    this.codigoTelefonoGenerado = '';
    this.codigoCorreoVenceEn = 0;
    this.codigoTelefonoVenceEn = 0;
    this.campoEnEdicion = null;
    this.mensaje = 'Perfil actualizado correctamente.';
    this.mensajeEsError = false;
  }

  private validarPasswordActual(): boolean {
    return this.profileForm.controls.passwordActual.value === this.usuarioActual?.password;
  }

  private correoYaRegistrado(correo: string): boolean {
    const correoNormalizado = this.normalizarCorreo(correo);
    const usuarios = JSON.parse(localStorage.getItem('usuarios') || '[]') as ProfileAccount[];
    const correoUsadoPorUsuario = usuarios.some((usuario) =>
      usuario.username.toLowerCase() !== this.username.toLowerCase() &&
      this.normalizarCorreo(usuario.email) === correoNormalizado
    );
    const correoUsadoPorDemo = this.demoAccounts.getAccounts().some((cuenta) =>
      cuenta.username.toLowerCase() !== this.username.toLowerCase() &&
      this.normalizarCorreo(cuenta.email) === correoNormalizado
    );

    return correoUsadoPorUsuario || correoUsadoPorDemo;
  }

  private validarCodigo(
    codigoGenerado: string,
    venceEn: number,
    codigoIngresado: string,
    destino: string
  ): boolean {
    if (!codigoGenerado) {
      this.mensaje = `Solicita el código de verificación para confirmar el ${destino}.`;
      this.mensajeEsError = true;
      return false;
    }

    if (Date.now() >= venceEn) {
      this.mensaje = `El código para confirmar el ${destino} venció. Solicita uno nuevo.`;
      this.mensajeEsError = true;
      return false;
    }

    if (codigoIngresado !== codigoGenerado) {
      this.mensaje = `El código para confirmar el ${destino} no es correcto.`;
      this.mensajeEsError = true;
      return false;
    }

    return true;
  }

  private generarCodigo(): string {
    const randomValue = new Uint32Array(1);
    window.crypto.getRandomValues(randomValue);
    return String(100000 + (randomValue[0] % 900000));
  }

  private actualizarClaveSuscripciones(correoAnterior: string, correoNuevo: string): void {
    if (correoAnterior === correoNuevo) {
      return;
    }

    const subscriptions = JSON.parse(
      localStorage.getItem('usoCloudSubscriptions') || '{}'
    ) as Record<string, ProfileSubscription | ProfileSubscription[]>;
    const anteriores = [
      ...this.aLista(subscriptions[correoAnterior]),
      ...this.aLista(subscriptions[this.username])
    ];

    if (anteriores.length > 0) {
      subscriptions[correoNuevo] = [
        ...this.aLista(subscriptions[correoNuevo]),
        ...anteriores
      ];
      delete subscriptions[correoAnterior];
      delete subscriptions[this.username];
      localStorage.setItem('usoCloudSubscriptions', JSON.stringify(subscriptions));
    }
  }

  private aLista(
    subscription: ProfileSubscription | ProfileSubscription[] | undefined
  ): ProfileSubscription[] {
    if (!subscription) {
      return [];
    }

    return Array.isArray(subscription) ? subscription : [subscription];
  }

  private normalizarCorreo(correo: string): string {
    return correo.trim().toLowerCase();
  }
}
