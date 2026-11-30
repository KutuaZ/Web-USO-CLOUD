import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';

@Component({
  imports: [CommonModule, RouterLink],
  selector: 'app-navbar',
  styleUrl: './navbar.css',
  templateUrl: './navbar.html',
})
export class Navbar {
  menuServiciosAbierto = false;
  menuUsuarioAbierto = false;
  usuarioIniciado = '';
  rolUsuario = '';

  constructor(private router: Router) {
    this.actualizarSesion();
    window.addEventListener('usoCloudSessionChanged', this.actualizarSesion);
    window.addEventListener('storage', this.actualizarSesion);
  }

  actualizarSesion = () => {
    this.usuarioIniciado = localStorage.getItem('usoCloudUsername') || '';
    this.rolUsuario = localStorage.getItem('usoCloudRole') || 'cliente';
  };

  navegarInicio(event: Event) {
    event.preventDefault();
    void this.router.navigate(['/']);
  }

  navegarCategoria(event: Event, slug: string) {
    event.preventDefault();
    void this.router.navigate(['/categoria', slug]);
  }

  navegarLogin(event: Event) {
    event.preventDefault();
    void this.router.navigate(['/login']);
  }

  navegarEditorCarrusel(event: Event) {
    event.preventDefault();
    void this.router.navigate(['/']).then(() => {
      window.setTimeout(() => {
        document.getElementById('carousel-editor')?.scrollIntoView({ behavior: 'smooth' });
      });
    });
  }

  alternarServicios() {
    this.menuServiciosAbierto = !this.menuServiciosAbierto;
    this.menuUsuarioAbierto = false;
  }

  alternarUsuario() {
    this.menuUsuarioAbierto = !this.menuUsuarioAbierto;
    this.menuServiciosAbierto = false;
  }

  alternarMenuUsuario(event: Event) {
    event.preventDefault();
    this.alternarUsuario();
  }

  cerrarSesion() {
    localStorage.removeItem('usoCloudUsername');
    localStorage.removeItem('usoCloudRole');
    this.actualizarSesion();
    this.menuUsuarioAbierto = false;
    void this.router.navigate(['/login']);
  }
}
