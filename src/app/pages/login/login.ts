import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

interface LoginUser {
  username: string;
  email: string;
  password: string;
  role?: 'cliente' | 'soporte' | 'admin';
}

@Component({
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  selector: 'app-login',
  styleUrl: './login.css',
  templateUrl: './login.html',
})
export class Login {
  loginForm;
  mensaje = '';
  mensajeEsError = false;

  private readonly demoAccounts: LoginUser[] = [
    { username: 'cliente', email: 'cliente@usocloud.demo', password: 'Cliente123!', role: 'cliente' },
    { username: 'soporte', email: 'soporte@usocloud.demo', password: 'Soporte123!', role: 'soporte' },
    { username: 'admin', email: 'admin@usocloud.demo', password: 'Admin123!', role: 'admin' }
  ];

  constructor(private formBuilder: FormBuilder, private router: Router) {
    this.loginForm = this.formBuilder.nonNullable.group({
      username: ['', Validators.required],
      password: ['', Validators.required]
    });
  }

  onSubmit(): void {
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      this.mensaje = 'Completa el usuario y la contraseña.';
      this.mensajeEsError = true;
      return;
    }

    const datos = this.loginForm.getRawValue();
    const identificador = datos.username.trim().toLowerCase();
    const usuariosGuardados = localStorage.getItem('usuarios');
    const registrados = usuariosGuardados
      ? JSON.parse(usuariosGuardados) as LoginUser[]
      : [];
    const usuarios = [...this.demoAccounts, ...registrados];

    const usuario = usuarios.find((item) =>
      item.username.toLowerCase() === identificador ||
      item.email.toLowerCase() === identificador
    );

    if (!usuario || usuario.password !== datos.password) {
      this.mensaje = 'Usuario o contraseña incorrectos.';
      this.mensajeEsError = true;
      return;
    }

    localStorage.setItem('usoCloudUsername', usuario.username);
    localStorage.setItem('usoCloudRole', usuario.role || 'cliente');
    window.dispatchEvent(new Event('usoCloudSessionChanged'));

    this.mensaje = `Sesión iniciada como ${usuario.username}.`;
    this.mensajeEsError = false;
    void this.router.navigate(['/']);
  }
}
