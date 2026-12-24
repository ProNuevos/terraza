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
      <app-rich-field label="Línea superior" [dark]="true" [value]="c().hero.kicker" (valueChange)="set('hero.kicker', $event)" />
      <app-rich-field label="Título principal" [dark]="true" [value]="c().hero.title" (valueChange)="set('hero.title', $event)" />
      <app-rich-field label="Párrafo" [dark]="true" [value]="c().hero.description" (valueChange)="set('hero.description', $event)" />
      <div class="ad-grid">
        <app-text-field label="Botón de la carta" [value]="c().hero.menuButton" (valueChange)="set('hero.menuButton', $event)" />
        <app-text-field label="Botón de reserva" [value]="c().hero.whatsappButton" (valueChange)="set('hero.whatsappButton', $event)" />
        <app-text-field label="Etiqueta sobre la foto" [value]="c().hero.caption" (valueChange)="set('hero.caption', $event)" />
      </div>
    </section>

    <section class="ad-card">
      <h2>Fotos</h2>
      <app-image-field label="Fondo de la portada" [value]="c().hero.background" (valueChange)="set('hero.background', $event)" />
      <app-image-field label="Foto principal" [value]="c().hero.featured.image" [alt]="c().hero.featured.alt"
                       (valueChange)="set('hero.featured.image', $event)" (altChange)="set('hero.featured.alt', $event)" />
      <div class="ad-grid">
        @for (card of c().hero.cards; track $index) {
          <app-image-field [label]="'Foto pequeña ' + ($index + 1)" [value]="card.image" (valueChange)="set('hero.cards.' + $index + '.image', $event)" />
        }
      </div>
    </section>

    <section class="ad-card">
      <h2>Cinta de frases</h2>
      <app-text-field label="Una frase por línea" [rows]="6" [value]="c().marquee.join('\\n')" (valueChange)="setLines('marquee', $event)" />
    </section>
  `,
})
export class HeroPage extends EditorPage {}
