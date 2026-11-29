import { Component } from '@angular/core';
import { CommonModule } from '@angular/common'; // Para *ngIf y *ngFor 
import { RouterLink } from '@angular/router';

interface ProfileSubscription {
  name: string;
  category: string;
  price: string;
  status: string;
}

@Component({
  selector: 'app-perfil',
  imports: [CommonModule, RouterLink],
  templateUrl: './perfil.html',
  styleUrl: './perfil.css'
})
export class Perfil {
  username = localStorage.getItem('usoCloudUsername') || 'No disponible';
  email = 'No disponible';
  rol = localStorage.getItem('usoCloudRole') || 'cliente';

  serviciosActivos: {
    nombre: string;
    categoria: string;
    precio: string;
    estado: string;
  }[] = [];

  constructor() {
    const usuarios = JSON.parse(localStorage.getItem('usuarios') || '[]') as {
      username: string;
      email: string;
      role?: string;
    }[];
    const usuario = usuarios.find((item) =>
      item.username.toLowerCase() === this.username.toLowerCase()
    );

    if (usuario) {
      this.email = usuario.email;
      this.rol = usuario.role || this.rol;
    } else if (this.username === 'cliente') {
      this.email = 'cliente@usocloud.demo';
    } else if (this.username === 'soporte') {
      this.email = 'soporte@usocloud.demo';
    } else if (this.username === 'admin') {
      this.email = 'admin@usocloud.demo';
    }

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
}