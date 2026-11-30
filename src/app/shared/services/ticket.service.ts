import { Injectable } from '@angular/core';

export type TicketPriority = 'baja' | 'media' | 'alta';
export type TicketStatus = 'abierto' | 'respondido' | 'resuelto' | 'cerrado';

/** Máximo número de palabras permitidas en descripción y respuesta */
export const MAX_TICKET_WORDS = 300;

export interface Ticket {
  id: string;
  cliente: string;
  titulo: string;
  descripcion: string;
  prioridad: TicketPriority;
  estado: TicketStatus;
  fechaCreacion: string;
  respuesta?: string;
  fechaRespuesta?: string;
  respondidoPor?: string;
}

export interface NewTicketData {
  titulo: string;
  descripcion: string;
  prioridad: TicketPriority;
}

const STORAGE_KEY = 'usoCloudTickets';

const initialTickets: Ticket[] = [];

@Injectable({ providedIn: 'root' })
export class TicketService {
  private static countWords(texto: string): number {
    return texto.trim().split(/\s+/).filter(Boolean).length;
  }

  private static validarPalabras(texto: string, tipo: 'descripción' | 'respuesta'): void {
    const total = TicketService.countWords(texto);
    if (total > MAX_TICKET_WORDS) {
      throw new Error(`${tipo} excede el máximo de ${MAX_TICKET_WORDS} palabras (tiene ${total})`);
    }
  }

  private getStored(): Ticket[] {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? (JSON.parse(raw) as Ticket[]) : [...initialTickets];
    } catch {
      return [...initialTickets];
    }
  }

  private save(tickets: Ticket[]): void {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tickets));
  }

  getTickets(): Ticket[] {
    return this.getStored();
  }

  getTicket(id: string): Ticket | undefined {
    return this.getStored().find((t) => t.id === id);
  }

  getTicketsByCliente(cliente: string): Ticket[] {
    return this.getStored().filter((t) => t.cliente === cliente);
  }

  createTicket(cliente: string, datos: NewTicketData): Ticket {
    TicketService.validarPalabras(datos.descripcion, 'descripción');
    const tickets = this.getStored();
    const ticket: Ticket = {
      id: Date.now().toString(36) + Math.random().toString(36).slice(2, 7),
      cliente,
      titulo: datos.titulo.trim(),
      descripcion: datos.descripcion.trim(),
      prioridad: datos.prioridad,
      estado: 'abierto',
      fechaCreacion: new Date().toISOString(),
    };
    tickets.push(ticket);
    this.save(tickets);
    return ticket;
  }

  respondTicket(id: string, respuesta: string, respondidoPor: string): void {
    TicketService.validarPalabras(respuesta, 'respuesta');
    const tickets = this.getStored();
    const index = tickets.findIndex((t) => t.id === id);
    if (index === -1) {
      return;
    }
    tickets[index] = {
      ...tickets[index],
      estado: 'respondido',
      respuesta: respuesta.trim(),
      fechaRespuesta: new Date().toISOString(),
      respondidoPor,
    };
    this.save(tickets);
  }

  editarRespuesta(id: string, respuesta: string, respondidoPor: string): void {
    TicketService.validarPalabras(respuesta, 'respuesta');
    const tickets = this.getStored();
    const index = tickets.findIndex((t) => t.id === id);
    if (index === -1) {
      return;
    }
    tickets[index] = {
      ...tickets[index],
      estado: 'respondido',
      respuesta: respuesta.trim(),
      fechaRespuesta: new Date().toISOString(),
      respondidoPor,
    };
    this.save(tickets);
  }

  eliminarRespuesta(id: string): void {
    const tickets = this.getStored();
    const index = tickets.findIndex((t) => t.id === id);
    if (index === -1) {
      return;
    }
    tickets[index] = {
      ...tickets[index],
      estado: 'abierto',
      respuesta: undefined,
      fechaRespuesta: undefined,
      respondidoPor: undefined,
    };
    this.save(tickets);
  }

  cambiarEstado(id: string, estado: TicketStatus): void {
    const tickets = this.getStored();
    const index = tickets.findIndex((t) => t.id === id);
    if (index === -1) {
      return;
    }
    tickets[index] = {
      ...tickets[index],
      estado,
    };
    this.save(tickets);
  }

  cambiarPrioridad(id: string, prioridad: TicketPriority): void {
    const tickets = this.getStored();
    const index = tickets.findIndex((t) => t.id === id);
    if (index === -1) {
      return;
    }
    tickets[index] = {
      ...tickets[index],
      prioridad,
    };
    this.save(tickets);
  }

  eliminarTicket(id: string): void {
    const tickets = this.getStored().filter((t) => t.id !== id);
    this.save(tickets);
  }
}