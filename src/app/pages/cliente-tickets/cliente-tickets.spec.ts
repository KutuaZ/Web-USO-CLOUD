import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { ClienteTickets } from './cliente-tickets';
import { TicketService } from '../../shared/services/ticket.service';

/**
 * @description Archivo de pruebas predeterminado para el componente ClienteTickets.
 * @group Components
 */
describe('ClienteTickets', () => {
  let component: ClienteTickets;
  let fixture: ComponentFixture<ClienteTickets>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ClienteTickets],
      providers: [provideRouter([]), TicketService],
    }).compileComponents();

    fixture = TestBed.createComponent(ClienteTickets);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
