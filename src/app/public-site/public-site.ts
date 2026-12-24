import { afterNextRender, Component, computed, DestroyRef, effect, inject, signal } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { Meta, Title } from '@angular/platform-browser';
import { Router } from '@angular/router';
import { ContentStore } from '../core/content/content.store';
import { MediaLibrary } from '../core/content/media.library';
import { CountUpDirective, isPreview, RevealDirective } from '../shared/reveal.directive';
import { RichDirective } from '../shared/rich.directive';
import { Reservation, reservationMessage, whatsappUrl } from './reservation';
import { themeVariables } from './theme';

@Component({
  selector: 'app-public-site',
  imports: [FormsModule, RichDirective, RevealDirective, CountUpDirective],
  templateUrl: './public-site.html',
})
export class PublicSite {
  private readonly store = inject(ContentStore);
  protected readonly media = inject(MediaLibrary);
  protected readonly content = isPreview() ? this.store.draft : this.store.published;

  private readonly router = inject(Router);
  private taps: number[] = [];
  protected readonly activeSection = signal('inicio');
  private readonly selected = signal('');
  protected readonly categories = computed(() => this.content().menu.categories.filter(category => category.visible));
  protected readonly category = computed(() =>
    this.categories().find(category => category.id === this.selected()) ?? this.categories()[0]);
  protected readonly phrases = computed(() => this.content().marquee.filter(text => text.trim()));
  protected readonly areas = computed(() => this.content().reservations.areas.filter(text => text.trim()));
  protected readonly people = computed(() => this.content().reservations.people.filter(text => text.trim()));
  protected readonly items = computed(() => this.category()?.items.filter(item => item.visible) ?? []);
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
      { id: 'nosotros', label: nav.about, shown: sections.about, icon: 'M12 3 3 10v11h6v-6h6v6h6V10z' },
      { id: 'menu', label: nav.menu, shown: sections.menu, icon: 'M6 3v7a2 2 0 0 0 2 2v9M10 3v7a2 2 0 0 1-2 2M8 3v6M17 3c-2 1-3 4-3 7h3v11' },
      { id: 'reservas', label: nav.reserve, shown: sections.reservations, icon: 'M5 5h14v15H5zM5 10h14M9 3v4M15 3v4M9 15l2 2 4-4' },
      { id: 'galeria', label: nav.gallery, shown: sections.gallery, icon: 'M4 5h16v14H4zM4 16l5-5 4 4 3-3 4 4M15 9h.01' },
      { id: 'contacto', label: nav.contact, shown: sections.footer, icon: 'M12 21s7-6 7-12a7 7 0 0 0-14 0c0 6 7 12 7 12zM12 11.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z' },
    ].filter(tab => tab.shown);
  });

  constructor() {
    const destroy = inject(DestroyRef);
    afterNextRender(() => {
      const spy = () => {
        const line = window.innerHeight * 0.45;
        const passed = [...document.querySelectorAll('header[id], section[id], footer[id]')]
          .filter(section => section.getBoundingClientRect().top <= line);
        const atEnd = window.innerHeight + window.scrollY >= document.body.scrollHeight - 4;
        const current = atEnd ? this.tabs().at(-1)?.id : passed.at(-1)?.id;
        this.activeSection.set(current ?? 'inicio');
      };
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
    window.scrollTo({ top: target.getBoundingClientRect().top + window.scrollY - 64, behavior: 'smooth' });
    history.replaceState(null, '', location.pathname + location.search + href);
  }

  protected submitReservation(form: NgForm): void {
    if (form.invalid || !this.reservation.name.trim()) {
      return;
    }
    const { reservations, business } = this.content();
    const message = reservationMessage(reservations.messageTemplate, business.name, this.reservation);
    window.open(this.whatsapp(message), '_blank', 'noopener,noreferrer');
  }
}
