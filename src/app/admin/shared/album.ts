import { Component, computed, input, output, signal } from '@angular/core';
import { ImageRef } from '../../core/content/content.model';
import { ALBUM_GROUPS, DISH_ALBUM } from '../../core/content/dish-album';

const plain = (text: string) => text.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();

@Component({
  selector: 'app-album',
  template: `
    <input #search class="ad-input" type="search" placeholder="Buscar plato o bebida…" aria-label="Buscar en el álbum" (input)="query.set(search.value)">
    <div class="ad-tabs ad-album-groups">
      @for (name of groups; track name) {
        <button type="button" [attr.aria-pressed]="group() === name" (click)="group.set(name)">{{ name }}</button>
      }
    </div>
    <div class="ad-picker-grid">
      @for (photo of photos(); track photo.ref) {
        <figure>
          <button type="button" [class.selected]="selected() === photo.ref" [disabled]="!selectable()" (click)="pick.emit(photo.ref)">
            <img [src]="photo.ref" [alt]="photo.name" loading="lazy">
          </button>
          <figcaption aria-hidden="true">{{ photo.name }}</figcaption>
        </figure>
      }
    </div>
    @if (!photos().length) {<p class="ad-empty">No hay fotos con ese nombre.</p>}
  `,
  host: { class: 'ad-album' },
})
export class Album {
  readonly selected = input<ImageRef>('');
  readonly selectable = input(true);
  readonly pick = output<ImageRef>();

  protected readonly groups = ['Todas', ...ALBUM_GROUPS];
  protected readonly group = signal('Todas');
  protected readonly query = signal('');
  protected readonly photos = computed(() => {
    const text = plain(this.query().trim());
    return DISH_ALBUM.filter(photo =>
      (text ? plain(photo.name).includes(text) : this.group() === 'Todas' || photo.group === this.group()));
  });
}
