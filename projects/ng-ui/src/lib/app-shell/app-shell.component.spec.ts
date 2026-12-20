import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AppShellComponent } from './app-shell.component';

@Component({
  standalone: true,
  imports: [AppShellComponent],
  template: `
    <ui-app-shell [sidebar]="sidebar()" [fluid]="fluid()">
      <div appNavbar>Navbar proyectado</div>
      <nav appSidebar>Sidebar proyectado</nav>
      <p>Contenido principal</p>
    </ui-app-shell>
  `,
})
class AppShellHost {
  readonly sidebar = signal(true);
  readonly fluid = signal(false);
}

describe('AppShellComponent', () => {
  let fixture: ComponentFixture<AppShellHost>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [AppShellHost] }).compileComponents();
    fixture = TestBed.createComponent(AppShellHost);
    fixture.detectChanges();
  });

  it('renders projected navbar, sidebar and main content', () => {
    expect(fixture.nativeElement.textContent).toContain('Navbar proyectado');
    expect(fixture.nativeElement.textContent).toContain('Sidebar proyectado');
    expect(fixture.nativeElement.textContent).toContain('Contenido principal');
  });

  it('renders main landmark', () => {
    expect(fixture.nativeElement.querySelector('main')).not.toBeNull();
  });

  it('applies fluid main padding mode', () => {
    const host = fixture.componentInstance;
    host.fluid.set(true);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('main').classList.contains('p-0')).toBe(true);
  });
});
