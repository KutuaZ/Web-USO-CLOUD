import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormControl, FormRecord, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AccountRole } from '../../shared/services/demo-accounts.service';

interface ManagedAccount {
  username: string;
  nombreCompleto: string;
  email: string;
  role?: AccountRole;
}

@Component({
  selector: 'app-admin-roles',
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './admin-roles.html',
  styleUrl: './admin-roles.css'
})
export class AdminRoles {
  cuentas: ManagedAccount[] = [];
  roleForm = new FormRecord<FormControl<AccountRole>>({});
  mensaje = '';
  mensajeEsError = false;
  readonly roles: { value: AccountRole; label: string }[] = [
    { value: 'cliente', label: 'Cliente' },
    { value: 'soporte', label: 'Soporte' },
    { value: 'admin', label: 'Administrador' }
  ];

  constructor(private router: Router) {
    this.cargarCuentas();
  }

  guardarRoles(): void {
    const usuarios = JSON.parse(localStorage.getItem('usuarios') || '[]') as ManagedAccount[];
    let hayCambios = false;
    let nuevoRolSesion: AccountRole | undefined;
    const usuarioSesion = localStorage.getItem('usoCloudUsername') || '';

    for (const cuenta of this.cuentas) {
      const nuevoRol = this.roleForm.controls[cuenta.username]?.value;
      const usuarioGuardado = usuarios.find((usuario) =>
        usuario.username.toLowerCase() === cuenta.username.toLowerCase()
      );

      if (!usuarioGuardado) {
        this.mensaje = `La cuenta "${cuenta.username}" ya no existe. Se recargó la lista.`;
        this.mensajeEsError = true;
        this.cargarCuentas();
        return;
      }

      if (nuevoRol && nuevoRol !== (usuarioGuardado.role || 'cliente')) {
        usuarioGuardado.role = nuevoRol;
        hayCambios = true;

        if (usuarioGuardado.username.toLowerCase() === usuarioSesion.toLowerCase()) {
          nuevoRolSesion = nuevoRol;
        }
      }
    }

    if (!hayCambios) {
      this.mensaje = 'No hay cambios de rol para guardar.';
      this.mensajeEsError = false;
      return;
    }

    localStorage.setItem('usuarios', JSON.stringify(usuarios));
    this.cargarCuentas();
    this.mensaje = 'Roles actualizados correctamente.';
    this.mensajeEsError = false;

    if (nuevoRolSesion) {
      localStorage.setItem('usoCloudRole', nuevoRolSesion);
      window.dispatchEvent(new Event('usoCloudSessionChanged'));

      if (nuevoRolSesion !== 'admin') {
        void this.router.navigate(['/']);
      }
    }
  }

  private cargarCuentas(): void {
    this.cuentas = JSON.parse(localStorage.getItem('usuarios') || '[]') as ManagedAccount[];
    this.cuentas.sort((a, b) => a.username.localeCompare(b.username, 'es'));
    this.roleForm = new FormRecord<FormControl<AccountRole>>({});

    for (const cuenta of this.cuentas) {
      this.roleForm.addControl(
        cuenta.username,
        new FormControl(cuenta.role || 'cliente', { nonNullable: true })
      );
    }
  }
}
