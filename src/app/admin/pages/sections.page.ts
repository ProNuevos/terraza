import { Component } from '@angular/core';
import { TextField } from '../shared/text-field';
import { EditorPage } from './editor-page';

@Component({
  imports: [TextField],
  template: `
    <section class="ad-card">
      <h2>Bloques visibles</h2>
      @for (section of sections; track section.key) {
        <label class="ad-check">
          <input #box type="checkbox" [checked]="c().sections[section.key]" (change)="set('sections.' + section.key, box.checked)">
          {{ section.label }}
        </label>
      }
    </section>
    <section class="ad-card">
      <h2>Menú superior</h2>
      <div class="ad-grid">
        @for (link of links; track link.key) {
          <app-text-field [label]="link.label" [value]="c().nav[link.key]" [maxlength]="30" (valueChange)="set('nav.' + link.key, $event)" />
        }
      </div>
    </section>
  `,
})
export class SectionsPage extends EditorPage {
  protected readonly sections = [
    { key: 'marquee', label: 'Cinta de frases' },
    { key: 'about', label: 'Nosotros' },
    { key: 'menu', label: 'Carta' },
    { key: 'gallery', label: 'Ambiente' },
    { key: 'reservations', label: 'Reservas' },
    { key: 'footer', label: 'Pie de página y contacto' },
  ] as const;
  protected readonly links = [
    { key: 'about', label: 'Enlace a Nosotros' },
    { key: 'menu', label: 'Enlace a la carta' },
    { key: 'gallery', label: 'Enlace a Ambiente' },
    { key: 'contact', label: 'Enlace a Contacto' },
    { key: 'reserve', label: 'Botón de reservar' },
  ] as const;
}
