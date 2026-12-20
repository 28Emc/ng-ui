import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NavbarComponent } from './navbar.component';

@Component({
  standalone: true,
  imports: [NavbarComponent],
  template: `
    <ui-navbar title="Administración" [sticky]="sticky" [bordered]="bordered">
      <button navbarStart type="button">Inicio</button>
      <button navbarEnd type="button">Perfil</button>
    </ui-navbar>
  `,
})
class NavbarHost {
  sticky = true;
  bordered = true;
}

describe('NavbarComponent', () => {
  let fixture: ComponentFixture<NavbarHost>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [NavbarHost] }).compileComponents();
    fixture = TestBed.createComponent(NavbarHost);
    fixture.detectChanges();
  });

  it('renders title and projected start/end content', () => {
    expect(fixture.nativeElement.textContent).toContain('Administración');
    expect(fixture.nativeElement.textContent).toContain('Inicio');
    expect(fixture.nativeElement.textContent).toContain('Perfil');
  });

  it('applies sticky and border classes', () => {
    const header = fixture.nativeElement.querySelector('header') as HTMLElement;
    expect(header.classList.contains('sticky')).toBe(true);
    expect(header.classList.contains('border-b')).toBe(true);
  });
});
