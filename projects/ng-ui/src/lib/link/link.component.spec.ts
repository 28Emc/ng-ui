import { Component, signal } from '@angular/core';
import { TestBed, ComponentFixture } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { LinkComponent, type LinkVariant } from './link.component';
import { LocaleService } from '../locale/locale.service';

@Component({
  selector: 'link-host',
  standalone: true,
  imports: [LinkComponent],
  template: `
    <ui-link
      [url]="url()"
      [routerUrl]="routerUrl()"
      [variant]="variant()"
      [target]="target()"
      [external]="external()"
      [disabled]="disabled()"
      (clicked)="onClicked()"
    >
      Enlace
    </ui-link>
  `,
})
class LinkHost {
  readonly url = signal('');
  readonly routerUrl = signal<string | unknown[] | null>(null);
  readonly variant = signal<LinkVariant>('default');
  readonly target = signal('_self');
  readonly external = signal(false);
  readonly disabled = signal(false);
  clickedCount = 0;

  onClicked(): void {
    this.clickedCount += 1;
  }
}

describe('LinkComponent', () => {
  let fixture: ComponentFixture<LinkHost>;
  let host: LinkHost;
  let locale: LocaleService;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LinkHost],
      providers: [provideRouter([])],
    }).compileComponents();
    fixture = TestBed.createComponent(LinkHost);
    host = fixture.componentInstance;
    locale = TestBed.inject(LocaleService);
    fixture.detectChanges();
  });

  function anchor(): HTMLAnchorElement {
    return fixture.nativeElement.querySelector('ui-link a') as HTMLAnchorElement;
  }

  it('renders an anchor with the projected content', () => {
    expect(anchor().tagName).toBe('A');
    expect(anchor().textContent?.trim()).toBe('Enlace');
  });

  it('binds the url as href', () => {
    expect(anchor().getAttribute('href')).toBeNull();
    host.url.set('https://example.com');
    fixture.detectChanges();
    expect(anchor().getAttribute('href')).toBe('https://example.com');
  });

  it('binds a router url through RouterLink', () => {
    host.routerUrl.set('/settings');
    fixture.detectChanges();
    expect(anchor().getAttribute('href')).toBe('/settings');
  });

  it('uses the native default target without a rel', () => {
    expect(anchor().getAttribute('target')).toBe('_self');
    expect(anchor().getAttribute('rel')).toBeNull();
  });

  it('marks external links, secures them and announces the new tab', () => {
    host.external.set(true);
    fixture.detectChanges();

    expect(anchor().getAttribute('target')).toBe('_blank');
    expect(anchor().getAttribute('rel')).toBe('noopener noreferrer');
    expect(anchor().querySelector('svg[aria-hidden="true"]')).not.toBeNull();
    const srText = anchor().querySelector('.sr-only');
    expect(srText?.textContent).toBe(locale.translate('opensInNewTab'));
  });

  it('applies the selected variant classes', () => {
    host.variant.set('danger');
    fixture.detectChanges();
    expect(anchor().classList.contains('text-danger')).toBe(true);
  });

  it('emits clicked on activation', () => {
    anchor().dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
    expect(host.clickedCount).toBe(1);
  });

  it('blocks activation and removes it from the tab order when disabled', () => {
    host.disabled.set(true);
    fixture.detectChanges();

    expect(anchor().getAttribute('aria-disabled')).toBe('true');
    expect(anchor().getAttribute('tabindex')).toBe('-1');
    const event = new MouseEvent('click', { bubbles: true, cancelable: true });
    anchor().dispatchEvent(event);
    expect(event.defaultPrevented).toBe(true);
    expect(host.clickedCount).toBe(0);
    expect(anchor().classList.contains('text-muted')).toBe(true);
    expect(anchor().classList.contains('opacity-50')).toBe(false);
  });
});
