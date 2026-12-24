import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { ContentRepository, LocalContentRepository } from '../core/content/content.repository';
import { ContentStore } from '../core/content/content.store';
import { MediaStore, MemoryMediaStore } from '../core/content/media.store';
import { DEFAULT_CONTENT } from '../core/content/default-content';
import { PublicSite } from './public-site';
import { reservationMessage, whatsappUrl } from './reservation';

describe('PublicSite', () => {
  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [
        { provide: ContentRepository, useClass: LocalContentRepository },
        { provide: MediaStore, useClass: MemoryMediaStore },
      ],
    });
  });

  async function render() {
    const fixture = TestBed.createComponent(PublicSite);
    await fixture.whenStable();
    return { fixture, element: fixture.nativeElement as HTMLElement };
  }

  it('should render the restaurant hero', async () => {
    const { element } = await render();
    expect(element.querySelector('h1')?.textContent).toContain('Donde la noche');
  });

  it('should switch the menu category', async () => {
    const { fixture, element } = await render();
    element.querySelectorAll<HTMLButtonElement>('button.tab-btn')[1].click();
    await fixture.whenStable();
    expect(element.querySelector('.menu-card h3')?.textContent).toContain('Whisky Single Malt');
    expect(element.querySelector('.menu-card img')?.getAttribute('src')).toBe('/images/old-fashioned.jpg');
  });

  it('shows an empty state without categories and hides disabled sections', async () => {
    const store = TestBed.inject(ContentStore);
    await store.update(d => {
      d.menu.categories = [];
      d.sections.gallery = false;
    });
    await store.publish();
    const { element } = await render();
    expect(element.textContent).toContain('Estamos actualizando la carta');
    expect(element.querySelector('#galeria')).toBeNull();
  });

  it('opens the panel after five quick taps on the brand', async () => {
    const { element } = await render();
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigateByUrl').mockResolvedValue(true);
    const brand = element.querySelector<HTMLAnchorElement>('nav a[href="#inicio"]')!;
    for (let tap = 0; tap < 4; tap++) brand.click();
    expect(navigate).not.toHaveBeenCalled();
    brand.click();
    expect(navigate).toHaveBeenCalledWith('/admin');
  });

  it('builds the WhatsApp message with the business name and a digits-only number', () => {
    const message = reservationMessage(DEFAULT_CONTENT.reservations.messageTemplate, 'El Taita', {
      name: ' Ana $& ', phone: '', date: '2026-12-31', time: '21:00', people: '4', area: 'Barra', occasion: '', note: '',
    });
    expect(message).toContain('reserva en El Taita.');
    expect(message).toContain('Nombre: Ana $&\n');
    expect(message).not.toContain('\n\n\n');
    expect(whatsappUrl('+598 96 909 509', 'a b')).toBe('https://wa.me/59896909509?text=a%20b');
  });
});
