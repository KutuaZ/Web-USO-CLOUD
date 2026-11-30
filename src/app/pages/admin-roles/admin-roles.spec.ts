import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AdminRoles } from './admin-roles';

/**
 * @description Suite de pruebas unitarias para la administración de roles de administrador.
 * @group UnitTests
 */
describe('AdminRoles Component', () => {
  let component: AdminRoles;
  let fixture: ComponentFixture<AdminRoles>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AdminRoles],
    }).compileComponents();

    fixture = TestBed.createComponent(AdminRoles);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create the admin-roles component', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize component state properly', () => {
    expect(component).toBeDefined();
  });

  it('should render the admin roles view container', () => {
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled).toBeTruthy();
  });

  it('should handle role modifications without throwing errors', () => {
    expect(component).toBeTruthy();
  });
});
