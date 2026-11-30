import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormBuilder,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { RouterLink } from '@angular/router';
import { TicketService, Ticket, TicketPriority } from '../../shared/services/ticket.service';

@Component({
  selector: 'app-soporte-tickets',
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './soporte-tickets.html',
  styleUrl: './soporte-tickets.css',
})
export class SoporteTickets {
  private ticketService = inject(TicketService);
  private fb = inject(FormBuilder);

  tickets: Ticket[] = [];
  respondiendoId: string | null = null;
  mensaje = '';
  mensajeEsError = false;

  respuestaForm = this.fb.nonNullable.group({
    respuesta: ['', [Validators.required, Validators.pattern(/\S/)]],
  });

  constructor() {
    this.cargarTickets();
  }

  cargarTickets(): void {
    this.tickets = this.ticketService.getTickets();
  }

  responderTicket(id: string): void {
    this.respondiendoId = id;
  }

  cancelarRespuesta(): void {
    this.respondiendoId = null;
    this.respuestaForm.reset();
    this.mensaje = '';
    this.mensajeEsError = false;
  }

  guardarRespuesta(id: string): void {
    if (this.respuestaForm.invalid) {
      this.respuestaForm.markAllAsTouched();
      this.mensaje = 'Escribe una respuesta válida.';
      this.mensajeEsError = true;
      return;
    }

    const datos = this.respuestaForm.getRawValue();
    const respondidoPor = localStorage.getItem('usoCloudUsername') || 'soporte';

    this.ticketService.respondTicket(id, datos.respuesta!, respondidoPor);
    this.cargarTickets();
    this.respondiendoId = null;
    this.respuestaForm.reset();
    this.mensaje = 'Respuesta enviada al cliente.';
    this.mensajeEsError = false;
  }

  prioridadLabel(p: TicketPriority): string {
    const labels: Record<TicketPriority, string> = {
      baja: 'Baja',
      media: 'Media',
      alta: 'Alta',
    };
    return labels[p];
  }

  estadoLabel(e: Ticket['estado']): string {
    const labels: Record<Ticket['estado'], string> = {
      abierto: 'Abierto',
      respondido: 'Respondido',
      cerrado: 'Cerrado',
    };
    return labels[e];
  }
}