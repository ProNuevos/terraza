import { Component } from '@angular/core';
import { FONTS, fontStack } from '../../core/content/content.model';
import { DEFAULT_CONTENT } from '../../core/content/default-content';
import { TextField } from '../shared/text-field';
import { EditorPage } from './editor-page';

@Component({
  imports: [TextField],
  template: `
    <section class="ad-card">
      <header>
        <h2>Colores</h2>
        <button type="button" class="ad-btn ad-btn-small" (click)="reset()">Volver a los originales</button>
      </header>
      <div class="ad-grid">
        @for (color of colors; track color.key) {
          <app-text-field type="color" [label]="color.label" [value]="c().theme[color.key]" (valueChange)="set('theme.' + color.key, $event)" />
        }
      </div>
    </section>

    <section class="ad-card">
      <h2>Tipos de letra</h2>
      <div class="ad-grid">
        @for (choice of fontChoices; track choice.key) {
          <label class="ad-field">
            <span>{{ choice.label }}</span>
            <select #select class="ad-input" (change)="set('theme.' + choice.key, select.value)">
              @for (font of fonts; track font.id) {
                <option [value]="font.id" [selected]="c().theme[choice.key] === font.id">{{ font.id }}</option>
              }
            </select>
            <span [style.fontFamily]="stack(c().theme[choice.key])" style="font-size:1.4rem">Parrilla, café y buenos momentos</span>
          </label>
        }
      </div>
    </section>
  `,
})
export class AppearancePage extends EditorPage {
  protected readonly fonts = FONTS;
  protected readonly stack = fontStack;
  protected readonly colors = [
    { key: 'primary', label: 'Principal' },
    { key: 'accent', label: 'Acento y botones' },
    { key: 'highlight', label: 'Destacado' },
    { key: 'dark', label: 'Oscuro (barra y pie)' },
    { key: 'background', label: 'Fondo' },
  ] as const;
  protected readonly fontChoices = [
    { key: 'headingFont', label: 'Títulos' },
    { key: 'bodyFont', label: 'Texto general' },
  ] as const;

  protected reset(): void {
    this.set('theme', structuredClone(DEFAULT_CONTENT.theme));
  }
}
