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

  it('moves the bubble to the tapped tab and hides it on the hero', async () => {
    window.scrollTo = () => {};
    const { fixture, element } = await render();
    const bubble = element.querySelector<HTMLElement>('.tab-bubble')!;
    expect(bubble.classList).toContain('off');
    element.querySelector<HTMLAnchorElement>('.tabbar a[href="#reservas"]')!.click();
    await fixture.whenStable();
    expect(bubble.classList).not.toContain('off');
    expect(bubble.classList).toContain('reserve');
    expect(bubble.style.transform).toBe('translateX(200%)');
  });

  it('lifts specialties out of their tab and hides them with the dish', async () => {
    const store = TestBed.inject(ContentStore);
    const names = (element: HTMLElement, selector: string) => [...element.querySelectorAll(selector)].map(node => node.textContent!.trim());
    await store.update(d => {
      d.menu.categories[3].items.forEach(item => item.special = true);
      d.menu.categories[0].items[0].special = true;
      d.menu.specialOrder = ['principales-1', 'cocteles-1'];
    });
    await store.publish();
    const { fixture, element } = await render();
    const open = async (name: string) => {
      [...element.querySelectorAll<HTMLButtonElement>('button.tab-btn')].find(button => button.textContent!.trim() === name)!.click();
      await fixture.whenStable();
    };
    expect(element.querySelector('button.tab-btn')!.classList).toContain('tab-specials');
    expect(element.querySelector('button.tab-btn.active')!.classList).toContain('tab-specials');
    expect(names(element, '.special-card h4').slice(0, 2)).toEqual(['Rib Eye 400 g', 'Negroni de la Casa']);
    await open('Cocteles');
    expect(element.querySelector('.special-card')).toBeNull();
    expect(names(element, 'button.tab-btn')).not.toContain('Platos principales');
    expect(names(element, '.menu-card h3')).not.toContain('Negroni de la Casa');

    await store.update(d => d.menu.categories[3].items[0].visible = false);
    await store.publish();
    await fixture.whenStable();
    await open('Especialidad de la casa');
    expect(names(element, '.special-card h4')).not.toContain('Rib Eye 400 g');

    await store.update(d => d.menu.categories.forEach(c => c.items.forEach(item => item.special = false)));
    await store.publish();
    await fixture.whenStable();
    expect(element.querySelector('.specials, .tab-specials')).toBeNull();
    expect(names(element, '.menu-card h3')).toContain('Negroni de la Casa');
  });

  it('books from a modal and only sends a complete reservation', async () => {
    const { fixture, element } = await render();
    const dialog = element.querySelector('dialog')!;
    dialog.showModal = vi.fn();
    dialog.close = vi.fn();
    const open = vi.spyOn(window, 'open').mockReturnValue(null);
    const send = async () => {
      element.querySelector('form')!.dispatchEvent(new Event('submit'));
      await fixture.whenStable();
    };

    element.querySelector<HTMLButtonElement>('.booking-open')!.click();
    element.querySelector<HTMLAnchorElement>('.tabbar a[href="#reservas"]')!.click();
    expect(dialog.showModal).toHaveBeenCalledTimes(2);

    await send();
    expect(open).not.toHaveBeenCalled();
    expect(element.querySelector('.booking-error')).toBeTruthy();

    for (const [id, value] of [['f-nombre', 'Ana'], ['f-fecha', '2027-01-15']]) {
      const input = element.querySelector<HTMLInputElement>('#' + id)!;
      input.value = value;
      input.dispatchEvent(new Event('input'));
    }
    await fixture.whenStable();
    await send();
    expect(open.mock.calls[0][0]).toContain('wa.me');
    expect(dialog.close).toHaveBeenCalled();
    open.mockRestore();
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
