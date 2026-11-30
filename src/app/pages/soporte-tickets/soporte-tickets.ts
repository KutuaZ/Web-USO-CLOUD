import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import {
  TicketService,
  Ticket,
  TicketPriority,
  TicketStatus,
} from '../../shared/services/ticket.service';

@Component({
  selector: 'app-soporte-tickets',
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './soporte-tickets.html',
  styleUrl: './soporte-tickets.css',
})
export class SoporteTickets {
  private ticketService = inject(TicketService);
  private fb = inject(FormBuilder);

  tickets: Ticket[] = [];
  respondiendoId: string | null = null;
  editandoEstadoId: string | null = null;
  editandoPrioridadId: string | null = null;
  mensaje = '';
  mensajeEsError = false;

  respuestaForm = this.fb.nonNullable.group({
    respuesta: ['', [Validators.required, Validators.pattern(/\S/)]],
  });

  estadoForm = this.fb.nonNullable.group({
    estado: ['abierto' as TicketStatus, Validators.required],
  });

  prioridadForm = this.fb.nonNullable.group({
    prioridad: ['media' as TicketPriority, Validators.required],
  });

  constructor() {
    this.cargarTickets();
  }

  cargarTickets(): void {
    this.tickets = this.ticketService.getTickets();
  }

  responderTicket(id: string): void {
    this.respondiendoId = id;
    this.editandoEstadoId = null;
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
      this.mensaje = 'Escribe una respuesta valida.';
      this.mensajeEsError = true;
      return;
    }

    const datos = this.respuestaForm.getRawValue();
    const respondidoPor = localStorage.getItem('usoCloudUsername') || 'soporte';

    const ticket = this.tickets.find((t) => t.id === id);
    if (ticket?.respuesta) {
      this.ticketService.editarRespuesta(id, datos.respuesta!, respondidoPor);
      this.mensaje = 'Respuesta actualizada correctamente.';
    } else {
      this.ticketService.respondTicket(id, datos.respuesta!, respondidoPor);
      this.mensaje = 'Respuesta enviada al cliente.';
    }
    this.mensajeEsError = false;
    this.cargarTickets();
    this.respondiendoId = null;
    this.respuestaForm.reset();
  }

  eliminarRespuesta(id: string): void {
    if (!window.confirm('Eliminar la respuesta de este ticket?')) {
      return;
    }
    this.ticketService.eliminarRespuesta(id);
    this.cargarTickets();
    this.respondiendoId = null;
    this.mensaje = 'Respuesta eliminada. El ticket queda abierto.';
    this.mensajeEsError = false;
  }

  editarEstado(id: string): void {
    this.editandoEstadoId = id;
    const ticket = this.tickets.find((t) => t.id === id);
    if (ticket) {
      this.estadoForm.reset({ estado: ticket.estado });
    }
  }

  cancelarEstado(): void {
    this.editandoEstadoId = null;
    this.estadoForm.reset();
  }

  guardarEstado(id: string): void {
    if (this.estadoForm.invalid) {
      this.mensaje = 'Selecciona un estado valido.';
      this.mensajeEsError = true;
      return;
    }
    const datos = this.estadoForm.getRawValue();
    this.ticketService.cambiarEstado(id, datos.estado!);
    this.cargarTickets();
    this.editandoEstadoId = null;
    this.mensaje = 'Estado del ticket actualizado.';
    this.mensajeEsError = false;
  }

  editarPrioridad(id: string): void {
    this.editandoPrioridadId = id;
    const ticket = this.tickets.find((t) => t.id === id);
    if (ticket) {
      this.prioridadForm.reset({ prioridad: ticket.prioridad });
    }
  }

  guardarPrioridad(id: string): void {
    if (this.prioridadForm.invalid) {
      this.mensaje = 'Selecciona una prioridad valida.';
      this.mensajeEsError = true;
      return;
    }
    const datos = this.prioridadForm.getRawValue();
    this.ticketService.cambiarPrioridad(id, datos.prioridad!);
    this.cargarTickets();
    this.editandoPrioridadId = null;
    this.mensaje = 'Prioridad actualizada.';
    this.mensajeEsError = false;
  }

  cancelarPrioridad(): void {
    this.editandoPrioridadId = null;
    this.prioridadForm.reset();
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
      resuelto: 'Resuelto',
      cerrado: 'Cerrado',
    };
    return labels[e];
  }

  esRespondido(ticket: Ticket): boolean {
    return ticket.estado === 'respondido';
  }

  eliminarTicket(id: string): void {
    if (!window.confirm('¿Eliminar este ticket permanentemente?')) {
      return;
    }
    this.ticketService.eliminarTicket(id);
    this.cargarTickets();
    this.mensaje = 'Ticket eliminado correctamente.';
    this.mensajeEsError = false;
  }
}