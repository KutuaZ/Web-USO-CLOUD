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

  constructor(private router: Router) {
  }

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

  alternarServicios() {
    this.menuServiciosAbierto = !this.menuServiciosAbierto;
    this.menuUsuarioAbierto = false;
  }

  alternarUsuario() {
    this.menuUsuarioAbierto = !this.menuUsuarioAbierto;
    this.menuServiciosAbierto = false;
  }

}
