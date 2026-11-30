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
  selector: 'app-cliente-tickets',
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './cliente-tickets.html',
  styleUrl: './cliente-tickets.css',
})
export class ClienteTickets {
  private ticketService = inject(TicketService);
  private fb = inject(FormBuilder);

  cliente = localStorage.getItem('usoCloudUsername') || '';
  tickets: Ticket[] = [];
  mostrandoFormulario = false;
  mensaje = '';
  mensajeEsError = false;

  ticketForm = this.fb.nonNullable.group({
    titulo: ['', [Validators.required, Validators.pattern(/\S/)]],
    descripcion: ['', [Validators.required, Validators.pattern(/\S/)]],
    prioridad: ['media' as TicketPriority, Validators.required],
  });

  constructor() {
    this.cargarTickets();
  }

  cargarTickets(): void {
    this.tickets = this.ticketService.getTicketsByCliente(this.cliente);
  }

  alternarFormulario(): void {
    this.mostrandoFormulario = !this.mostrandoFormulario;
    this.mensaje = '';
    this.mensajeEsError = false;
  }

  crearTicket(): void {
    if (this.ticketForm.invalid) {
      this.ticketForm.markAllAsTouched();
      this.mensaje = 'Completa el título y la descripción del ticket.';
      this.mensajeEsError = true;
      return;
    }

    const datos = this.ticketForm.getRawValue();
    this.ticketService.createTicket(this.cliente, {
      titulo: datos.titulo!,
      descripcion: datos.descripcion!,
      prioridad: datos.prioridad!,
    });

    this.cargarTickets();
    this.ticketForm.reset({ prioridad: 'media' });
    this.mostrandoFormulario = false;
    this.mensaje = 'Ticket creado correctamente.';
    this.mensajeEsError = false;
  }

  cerrarTicket(id: string): void {
    if (!window.confirm('¿Cerrar este ticket?')) {
      return;
    }
    this.ticketService.eliminarTicket(id);
    this.cargarTickets();
    this.mensaje = 'Ticket cerrado.';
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