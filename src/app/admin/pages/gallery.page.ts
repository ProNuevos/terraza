import { Component } from '@angular/core';
import { newId } from '../../core/content/content.model';
import { ImageField } from '../shared/image-field';
import { RichField } from '../shared/rich-field';
import { TextField } from '../shared/text-field';
import { EditorPage } from './editor-page';

@Component({
  imports: [TextField, RichField, ImageField],
  template: `
    <section class="ad-card">
      <h2>Encabezado</h2>
      <app-rich-field label="Línea superior" [value]="c().gallery.kicker" (valueChange)="set('gallery.kicker', $event)" />
      <app-rich-field label="Título" [value]="c().gallery.title" (valueChange)="set('gallery.title', $event)" />
    </section>

    <section class="ad-card">
      <header>
        <h2>Galería</h2>
        <button type="button" class="ad-btn ad-btn-small" (click)="add('gallery.images', { image: '', alt: '' })">Agregar foto</button>
      </header>
      @for (photo of c().gallery.images; track $index) {
        <div class="ad-item">
          <app-image-field [label]="'Foto ' + ($index + 1)" [value]="photo.image" [alt]="photo.alt"
                           (valueChange)="set('gallery.images.' + $index + '.image', $event)" (altChange)="set('gallery.images.' + $index + '.alt', $event)" />
          <div class="ad-actions">
            <button type="button" class="ad-btn ad-btn-small" [disabled]="$first" (click)="shift('gallery.images', $index, -1)">Subir</button>
            <button type="button" class="ad-btn ad-btn-small" [disabled]="$last" (click)="shift('gallery.images', $index, 1)">Bajar</button>
            <button type="button" class="ad-btn ad-btn-small ad-btn-text-danger" (click)="removeAt('gallery.images', $index, '¿Quitar esta foto de la galería?')">Borrar</button>
          </div>
        </div>
      } @empty {
        <p class="ad-empty">La galería está vacía. Agregá una foto del local.</p>
      }
    </section>

    <section class="ad-card">
      <header>
        <h2>Espacios y promociones</h2>
        <button type="button" class="ad-btn ad-btn-small" (click)="addSpace()">Agregar tarjeta</button>
      </header>
      @for (space of c().gallery.spaces; track space.id) {
        <div class="ad-item">
          <app-rich-field label="Título" [value]="space.title" (valueChange)="set('gallery.spaces.' + $index + '.title', $event)" />
          <app-rich-field label="Texto" [value]="space.text" (valueChange)="set('gallery.spaces.' + $index + '.text', $event)" />
          <app-text-field type="color" label="Color" [value]="space.color" (valueChange)="set('gallery.spaces.' + $index + '.color', $event)" />
          <div class="ad-actions">
            <button type="button" class="ad-btn ad-btn-small" [disabled]="$first" (click)="shift('gallery.spaces', $index, -1)">Subir</button>
            <button type="button" class="ad-btn ad-btn-small" [disabled]="$last" (click)="shift('gallery.spaces', $index, 1)">Bajar</button>
            <button type="button" class="ad-btn ad-btn-small ad-btn-text-danger" (click)="removeAt('gallery.spaces', $index, '¿Borrar esta tarjeta?')">Borrar</button>
          </div>
        </div>
      } @empty {
        <p class="ad-empty">No hay tarjetas. Agregá una para anunciar un espacio o una promo.</p>
      }
    </section>
  `,
})
export class GalleryPage extends EditorPage {
  protected addSpace(): void {
    this.add('gallery.spaces', { id: newId(), title: '<p>Nuevo espacio</p>', text: '', color: this.c().theme.accent });
  }
}
