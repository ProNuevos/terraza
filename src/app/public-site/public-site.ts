import { afterNextRender, Component, computed, DestroyRef, effect, ElementRef, inject, linkedSignal, signal, viewChild } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { Meta, Title } from '@angular/platform-browser';
import { Router } from '@angular/router';
import { ContentStore } from '../core/content/content.store';
import { MediaLibrary } from '../core/content/media.library';
import { specialties } from '../core/content/specialties';
import { CountUpDirective, isPreview, RevealDirective } from '../shared/reveal.directive';
import { Carousel } from '../shared/carousel';
import { RichDirective } from '../shared/rich.directive';
import { Reservation, reservationMessage, whatsappUrl } from './reservation';
import { themeVariables } from './theme';

@Component({
  selector: 'app-public-site',
  imports: [FormsModule, RichDirective, RevealDirective, CountUpDirective, Carousel],
  templateUrl: './public-site.html',
})
export class PublicSite {
  private readonly store = inject(ContentStore);
  protected readonly media = inject(MediaLibrary);
  protected readonly content = isPreview() ? this.store.draft : this.store.published;

  private readonly router = inject(Router);
  private taps: number[] = [];
  private pinned = 0;
  private spy?: () => void;
  private readonly booking = viewChild<ElementRef<HTMLDialogElement>>('booking');
  protected readonly attempted = signal(false);
  protected readonly today = new Date().toLocaleDateString('sv');
  private readonly bubble = viewChild<ElementRef<HTMLElement>>('bubble');
  protected readonly activeSection = signal('inicio');
  private readonly selected = signal('');
  protected readonly specials = computed(() => specialties(this.content().menu)
    .filter(({ item, category }) => item.visible && category.visible)
    .map(({ item }) => item));
  protected readonly categories = computed(() => this.content().menu.categories.filter(category => {
    const shown = category.items.filter(item => item.visible);
    return category.visible && !(shown.length && shown.every(item => item.special));
  }));
  protected readonly category = computed(() =>
    this.categories().find(category => category.id === this.selected()) ?? this.categories()[0]);
  protected readonly showSpecials = computed(() =>
    this.specials().length > 0 && !this.categories().some(category => category.id === this.selected()));
  protected readonly phrases = computed(() => this.content().marquee.filter(text => text.trim()));
  protected readonly areas = computed(() => this.content().reservations.areas.filter(text => text.trim()));
  protected readonly people = computed(() => this.content().reservations.people.filter(text => text.trim()));
  protected readonly items = computed(() => this.category()?.items.filter(item => item.visible && !item.special) ?? []);
  protected readonly hasWhatsapp = computed(() => /\d/.test(this.content().business.whatsapp));
  protected readonly telHref = computed(() => `tel:${this.content().business.phone.replace(/[^\d+]/g, '')}`);

  protected readonly reservation: Reservation = {
    name: '',
    phone: '',
    date: '',
    time: '20:00',
    people: this.content().reservations.people.find(text => text.trim()) ?? '2',
    area: this.content().reservations.areas.find(text => text.trim()) ?? '',
    occasion: '',
    note: '',
  };

  protected readonly tabs = computed(() => {
    const { nav, sections } = this.content();
    return [
      { id: 'nosotros', label: nav.about, shown: sections.about, icon: 'nosotros' },
      { id: 'menu', label: nav.menu, shown: sections.menu, icon: 'menu' },
      { id: 'reservas', label: nav.reserve, shown: sections.reservations, icon: 'reservas' },
      { id: 'galeria', label: nav.gallery, shown: sections.gallery, icon: 'ambiente' },
      { id: 'contacto', label: nav.contact, shown: sections.footer, icon: 'contacto' },
    ].filter(tab => tab.shown);
  });
  protected readonly activeTab = computed(() => this.tabs().findIndex(tab => tab.id === this.activeSection()));
  protected readonly bubbleTab = linkedSignal<number, number>({
    source: this.activeTab,
    computation: (index, previous) => index >= 0 ? index : previous?.value ?? 0,
  });

  constructor() {
    const destroy = inject(DestroyRef);
    effect(() => {
      const bubble = this.bubble()?.nativeElement;
      if (this.activeTab() < 0 || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
        return;
      }
      bubble?.animate?.([
        { transform: 'scale(1, 1)' },
        { transform: 'scale(1.35, .78)', offset: .3 },
        { transform: 'scale(.9, 1.14)', offset: .65 },
        { transform: 'scale(1, 1)' },
      ], { duration: 520, easing: 'ease-out' });
    });
    afterNextRender(() => {
      const spy = () => {
        if (this.pinned) {
          return;
        }
        const line = window.innerHeight * 0.45;
        const passed = [...document.querySelectorAll('header[id], section[id], footer[id]')]
          .filter(section => section.getBoundingClientRect().top <= line);
        const atEnd = window.innerHeight + window.scrollY >= document.body.scrollHeight - 4;
        const current = atEnd ? this.tabs().at(-1)?.id : passed.at(-1)?.id;
        this.activeSection.set(current ?? 'inicio');
      };
      this.spy = spy;
      window.addEventListener('scroll', spy, { passive: true });
      destroy.onDestroy(() => window.removeEventListener('scroll', spy));
    });
    const title = inject(Title);
    const meta = inject(Meta);
    effect(() => {
      const content = this.content();
      const variables = themeVariables(content, this.media.url(content.hero.background));
      Object.entries(variables).forEach(([name, value]) => document.documentElement.style.setProperty(name, value));
      title.setTitle(content.business.seoTitle);
      meta.updateTag({ name: 'description', content: content.business.seoDescription });
    });

    const reload = async (event: StorageEvent) => {
      if (event.key === null || event.key.startsWith('taita.')) {
        await this.media.init();
        await this.store.init();
      }
    };
    window.addEventListener('storage', reload);
    destroy.onDestroy(() => window.removeEventListener('storage', reload));
  }

  protected brandTap(event: Event): void {
    this.scrollTo(event);
    const now = Date.now();
    this.taps = [...this.taps.filter(time => now - time < 2500), now];
    if (this.taps.length >= 5 && !isPreview()) {
      this.taps = [];
      this.router.navigateByUrl('/admin');
    }
  }

  protected select(id: string): void {
    this.selected.set(id);
  }

  protected whatsapp(message: string): string {
    return whatsappUrl(this.content().business.whatsapp, message);
  }

  protected greeting(): string {
    return `Hola, quisiera información sobre ${this.content().business.name}.`;
  }

  protected scrollTo(event: Event): void {
    event.preventDefault();
    const href = (event.currentTarget as HTMLAnchorElement).getAttribute('href') ?? '';
    const target = document.querySelector(href);
    if (!target) {
      return;
    }
    // Without this the scroll spy drags the bubble through every section passed on the way.
    this.activeSection.set(href.slice(1));
    clearTimeout(this.pinned);
    this.pinned = window.setTimeout(() => this.pinned = 0, 1200);
    window.addEventListener('scrollend', () => {
      clearTimeout(this.pinned);
      this.pinned = 0;
    }, { once: true });
    window.scrollTo({ top: target.getBoundingClientRect().top + window.scrollY - 64, behavior: 'smooth' });
    history.replaceState(null, '', location.pathname + location.search + href);
  }

  protected openBooking(event: Event): void {
    event.preventDefault();
    const dialog = this.booking()?.nativeElement;
    if (!dialog || dialog.open) {
      return;
    }
    this.attempted.set(false);
    this.activeSection.set('reservas');
    dialog.showModal?.();
  }

  protected closeBooking(): void {
    this.booking()?.nativeElement.close?.();
  }

  protected closeOnBackdrop(event: Event): void {
    if (event.target === event.currentTarget) {
      this.closeBooking();
    }
  }

  protected bookingClosed(): void {
    this.spy?.();
  }

  protected submitReservation(form: NgForm): void {
    this.attempted.set(true);
    if (form.invalid || !this.reservation.name.trim()) {
      return;
    }
    const { reservations, business } = this.content();
    const message = reservationMessage(reservations.messageTemplate, business.name, this.reservation);
    window.open(this.whatsapp(message), '_blank', 'noopener,noreferrer');
    this.closeBooking();
  }
}
