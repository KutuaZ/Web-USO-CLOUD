import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ConversorDolarComponent } from '../../shared/conversor-dolar/conversor-dolar';

interface CloudSubscription {
  name: string;
  price: string;
  category: string;
  description: string;
  startedAt: string;
  status: 'Activa';
}

@Component({
  selector: 'app-compra',
  imports: [CommonModule, RouterLink, ConversorDolarComponent],
  templateUrl: './compra.html',
  styleUrl: './compra.css'
})
export class Compra implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  mensaje = '';
  mensajeEsError = false;

  // Variables que reciben los datos enviados desde vps, aiops, bases-datos o contenedores
  plan = 'Plan cloud';
  category = 'Sin categoría seleccionada';
  categorySlug = '';
  description = '';
  price = '$0 /mes';
  precioEnPesos = 0;

  cuentaCliente = 'Usuario no identificado';

  ngOnInit() {
    const params = this.route.snapshot.queryParamMap;
    this.plan = params.get('plan') || 'Plan cloud';
    this.category = params.get('category') || 'Selecciona un servicio desde el catálogo';
    this.categorySlug = params.get('categorySlug') || '';
    this.description = params.get('description') || '';
    this.price = params.get('price') || '$0 /mes';
    this.precioEnPesos = Number(this.price.replace(/\D/g, '')) || 0;

    this.cuentaCliente =
      localStorage.getItem('usoCloudUsername') || 'Usuario no identificado';
  }

  confirmarSuscripcion(): void {
    if (!localStorage.getItem('usoCloudUsername')) {
      this.mensaje = 'Debes iniciar sesión antes de suscribirte a un plan.';
      this.mensajeEsError = true;
      return;
    }

    const username = localStorage.getItem('usoCloudUsername') || '';
    const usuarios = JSON.parse(localStorage.getItem('usuarios') || '[]') as {
      username: string;
      email: string;
    }[];
    const usuario = usuarios.find((item) =>
      item.username.toLowerCase() === username.toLowerCase()
    );
    const accountKey = usuario?.email || username;

    const subscriptions = JSON.parse(
      localStorage.getItem('usoCloudSubscriptions') || '{}'
    ) as Record<string, CloudSubscription | CloudSubscription[]>;

    const existingSubscriptions = subscriptions[accountKey];
    const accountSubscriptions = Array.isArray(existingSubscriptions)
      ? existingSubscriptions
      : existingSubscriptions
        ? [existingSubscriptions]
        : [];

    accountSubscriptions.push({
      name: this.plan,
      price: this.price,
      category: this.category,
      description: this.description || 'Servicio de infraestructura cloud.',
      startedAt: new Date().toLocaleDateString('es-CL'),
      status: 'Activa'
    });
    subscriptions[accountKey] = accountSubscriptions;

    localStorage.setItem('usoCloudSubscriptions', JSON.stringify(subscriptions));
    this.mensaje = '¡Pago simulado exitoso! Recibirás más información en tu correo.';
    this.mensajeEsError = false;

    window.setTimeout(() => {
      void this.router.navigate(['/']);
    }, 1800);
  }
}
