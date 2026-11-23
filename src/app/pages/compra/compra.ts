import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormBuilder,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';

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
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './compra.html',
  styleUrl: './compra.css'
})
export class Compra implements OnInit {
  private route = inject(ActivatedRoute);
  private formBuilder = inject(FormBuilder);
  private router = inject(Router);

  checkoutForm;
  mensaje = '';
  mensajeEsError = false;

  // Variables que reciben los datos enviados desde vps, aiops, bases-datos o contenedores
  plan = 'Plan cloud';
  category = 'Sin categoría seleccionada';
  categorySlug = '';
  description = '';
  price = '$0 /mes';

  cuentaCliente = 'Usuario no identificado';

  constructor() {
    this.checkoutForm = this.formBuilder.nonNullable.group({
      nombreTitular: ['', Validators.required],
      numeroTarjeta: [
        '',
        [
          Validators.required,
          Validators.pattern(/^\d{16}$/)
        ]
      ],
      vencimiento: [
        '',
        [
          Validators.required,
          Validators.pattern(/^(0[1-9]|1[0-2])\/\d{2}$/)
        ]
      ],
      cvv: [
        '',
        [
          Validators.required,
          Validators.pattern(/^\d{3}$/)
        ]
      ]
    });
  }

  ngOnInit() {
    const params = this.route.snapshot.queryParamMap;
    this.plan = params.get('plan') || 'Plan cloud';
    this.category = params.get('category') || 'Selecciona un servicio desde el catálogo';
    this.categorySlug = params.get('categorySlug') || '';
    this.description = params.get('description') || '';
    this.price = params.get('price') || '$0 /mes';

    this.cuentaCliente =
      localStorage.getItem('usoCloudUsername') || 'Usuario no identificado';
  }

  confirmarSuscripcion(): void {
    if (!localStorage.getItem('usoCloudUsername')) {
      this.mensaje = 'Debes iniciar sesión antes de suscribirte a un plan.';
      this.mensajeEsError = true;
      return;
    }

    if (this.checkoutForm.invalid) {
      this.checkoutForm.markAllAsTouched();
      this.mensaje = 'Completa correctamente los datos de pago.';
      this.mensajeEsError = true;
      return;
    }

    const username = localStorage.getItem('usoCloudUsername') || '';
    const role = localStorage.getItem('usoCloudRole') || 'cliente';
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
    ) as Record<string, CloudSubscription>;

    subscriptions[accountKey] = {
      name: this.plan,
      price: this.price,
      category: this.category,
      description: this.description || 'Servicio de infraestructura cloud.',
      startedAt: new Date().toLocaleDateString('es-CL'),
      status: 'Activa'
    };

    localStorage.setItem('usoCloudSubscriptions', JSON.stringify(subscriptions));
    this.mensaje = '¡Pago simulado exitoso! Recibirás más información en tu correo.';
    this.mensajeEsError = false;

    window.setTimeout(() => {
      void this.router.navigate(['/']);
    }, 1800);
  }
}
