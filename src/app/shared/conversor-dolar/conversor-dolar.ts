import { HttpClient } from '@angular/common/http';
import { CommonModule } from '@angular/common';
import { Component, Input, inject, signal } from '@angular/core';
import { timeout } from 'rxjs';

interface IndicadorDolarResponse {
  serie?: { valor: number }[];
}

@Component({
  selector: 'app-conversor-dolar',
  imports: [CommonModule],
  templateUrl: './conversor-dolar.html',
  styleUrl: './conversor-dolar.css'
})
export class ConversorDolarComponent {
  @Input({ required: true }) precioClp!: number;

  private readonly http = inject(HttpClient);
  private readonly apiUrl = 'https://mindicador.cl/api/dolar';

  cargando = signal(false);
  error = signal('');
  precioUsd = signal<string | undefined>(undefined);

  convertir(): void {
    this.cargando.set(true);
    this.error.set('');
    this.precioUsd.set(undefined);

    this.http.get<IndicadorDolarResponse>(this.apiUrl).pipe(
      timeout({ first: 10000 })
    ).subscribe({
      next: (respuesta) => {
        const valorDolar = respuesta.serie?.find(
          (indicador) => Number.isFinite(indicador.valor) && indicador.valor > 0
        )?.valor;

        if (!valorDolar) {
          this.error.set('No se recibió un valor válido del dólar.');
          this.cargando.set(false);
          return;
        }

        this.precioUsd.set(
          new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD'
          }).format(this.precioClp / valorDolar)
        );
        this.cargando.set(false);
      },
      error: () => {
        this.error.set('No se pudo consultar el valor del dólar. Intenta nuevamente.');
        this.cargando.set(false);
      }
    });
  }
}
