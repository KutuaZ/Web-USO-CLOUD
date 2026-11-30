import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SoporteTickets } from './soporte-tickets';

/**
 * @description Archivo de pruebas predeterminado para el componente SoporteTickets.
 * @group Components
 */
describe('SoporteTickets', () => {
  let component: SoporteTickets;
  let fixture: ComponentFixture<SoporteTickets>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SoporteTickets]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SoporteTickets);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

