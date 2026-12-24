import { Component, computed, DestroyRef, effect, inject, signal } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { Meta, Title } from '@angular/platform-browser';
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

  constructor() {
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
    inject(DestroyRef).onDestroy(() => window.removeEventListener('storage', reload));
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
