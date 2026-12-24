import { Component } from '@angular/core';
import { ImageField } from '../shared/image-field';
import { RichField } from '../shared/rich-field';
import { TextField } from '../shared/text-field';
import { EditorPage } from './editor-page';

@Component({
  imports: [TextField, RichField, ImageField],
  template: `
    <section class="ad-card">
      <h2>Textos</h2>
      <app-rich-field label="Línea superior" [value]="c().about.kicker" (valueChange)="set('about.kicker', $event)" />
      <app-rich-field label="Título" [value]="c().about.title" (valueChange)="set('about.title', $event)" />
      <app-rich-field label="Texto" [value]="c().about.text" (valueChange)="set('about.text', $event)" />
    </section>

    <section class="ad-card">
      <h2>Fotos</h2>
      @for (photo of c().about.images; track $index) {
        <app-image-field [label]="'Foto ' + ($index + 1)" [value]="photo.image" [alt]="photo.alt"
                         (valueChange)="set('about.images.' + $index + '.image', $event)" (altChange)="set('about.images.' + $index + '.alt', $event)" />
      }
    </section>

    <section class="ad-card">
      <header>
        <h2>Cifras</h2>
        <button type="button" class="ad-btn ad-btn-small" [disabled]="c().about.stats.length >= 3" (click)="add('about.stats', { value: 0, label: '' })">Agregar cifra</button>
      </header>
      @for (stat of c().about.stats; track $index) {
        <div class="ad-item">
          <div class="ad-grid">
            <app-text-field type="number" label="Número" [value]="stat.value" (valueChange)="set('about.stats.' + $index + '.value', toNumber($event))" />
            <app-text-field label="Descripción" [value]="stat.label" (valueChange)="set('about.stats.' + $index + '.label', $event)" />
          </div>
          <div class="ad-actions">
            <button type="button" class="ad-btn ad-btn-small ad-btn-text-danger" (click)="removeAt('about.stats', $index, '¿Borrar esta cifra?')">Borrar</button>
          </div>
        </div>
      } @empty {
        <p class="ad-empty">No hay cifras. Agregá una para destacar, por ejemplo, los años del local.</p>
      }
    </section>
  `,
})
export class AboutPage extends EditorPage {
  protected toNumber(value: string): number {
    return Math.max(0, Number(value) || 0);
  }
}
