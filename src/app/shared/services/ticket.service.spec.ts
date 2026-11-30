import { TicketService, MAX_TICKET_WORDS } from './ticket.service';

/**
 * @description Suite de pruebas unitarias para el servicio TicketService.
 * Valida la correcta gestión del almacenamiento local y las restricciones de palabras.
 * @group UnitTests
 */
describe('TicketService – validación de palabras', () => {
  let service: TicketService;

  beforeEach(() => {
    localStorage.clear();
    service = new TicketService();
  });

  /**
   * @description Comprueba que la creación de un ticket falle si la descripción supera las 300 palabras.
   * @throws {Error} Si la descripción excede el límite de palabras.
   */
  it('debe lanzar error cuando la descripción excede el máximo de palabras permitidas', () => {
    const descripcionLarga = 'palabra '.repeat(MAX_TICKET_WORDS + 1);
    expect(() => {
      service.createTicket('cliente1', {
        titulo: 'Test',
        descripcion: descripcionLarga,
        prioridad: 'media',
      });
    }).toThrow();
  });

  /**
   * @description Comprueba que la respuesta a un ticket falle si el texto supera las 300 palabras.
   * @throws {Error} Si la respuesta excede el límite de palabras.
   */
  it('debe lanzar error cuando la respuesta excede el máximo de palabras permitidas', () => {
    service.createTicket('cliente1', {
      titulo: 'Test',
      descripcion: 'Descripción corta dentro del límite',
      prioridad: 'media',
    });
    const respuestaLarga = 'respuesta '.repeat(MAX_TICKET_WORDS + 1);
    expect(() => {
      service.respondTicket('1', respuestaLarga, 'soporte');
    }).toThrow();
  });
});

