import { Component, LOCALE_ID, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BottomSheetComponent, type BottomSheetSize } from './bottom-sheet.component';
import { UiBottomSheetFooterDirective } from './bottom-sheet-footer.directive';

@Component({
  standalone: true,
  imports: [BottomSheetComponent, UiBottomSheetFooterDirective],
  template: `
    <ui-bottom-sheet
      [open]="open()"
      (openChange)="open.set($event)"
      title="Opciones"
      subtitle="Acciones disponibles"
      [size]="size()"
    >
      <p>Contenido del sheet</p>
      <button uiBottomSheetFooter type="button">Confirmar</button>
    </ui-bottom-sheet>
  `,
})
class BottomSheetHost {
  readonly open = signal(true);
  readonly size = signal<BottomSheetSize>('default');
}

describe('BottomSheetComponent', () => {
  let fixture: ComponentFixture<BottomSheetHost>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BottomSheetHost],
      providers: [{ provide: LOCALE_ID, useValue: 'es-PE' }],
    }).compileComponents();
    fixture = TestBed.createComponent(BottomSheetHost);
    fixture.detectChanges();
  });

  it('renders title, subtitle and projected content', () => {
    const dialog = document.body.querySelector('[role="dialog"]');
    expect(dialog?.textContent).toContain('Opciones');
    expect(dialog?.textContent).toContain('Acciones disponibles');
    expect(dialog?.textContent).toContain('Contenido del sheet');
  });

  it('renders projected footer', () => {
    const dialog = document.body.querySelector('[role="dialog"]');
    expect(dialog?.textContent).toContain('Confirmar');
  });

  it('closes from the close button', () => {
    const close = document.body.querySelector(
      '[role="dialog"] button[aria-label]',
    ) as HTMLButtonElement;
    close.click();
    fixture.detectChanges();
    expect(fixture.componentInstance.open()).toBe(false);
  });

  it('closes on Escape', () => {
    const overlayContainer = document.querySelector('.cdk-overlay-container');
    overlayContainer?.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    fixture.detectChanges();
    expect(fixture.componentInstance.open()).toBe(false);
  });

  it('closes on backdrop click', () => {
    const backdrop = document.querySelector('.cdk-overlay-backdrop') as HTMLElement;
    backdrop?.click();
    fixture.detectChanges();
    expect(fixture.componentInstance.open()).toBe(false);
  });
});
