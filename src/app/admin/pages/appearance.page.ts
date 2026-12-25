import { Component, computed } from '@angular/core';
import { FONTS, fontStack } from '../../core/content/content.model';
import { DEFAULT_CONTENT } from '../../core/content/default-content';
import { EditorPage } from './editor-page';

const HEX = /^#[0-9a-f]{6}$/i;

@Component({
  template: `
    <section class="ad-card">
      <header><h2>Paletas listas</h2></header>
      <div class="ad-palettes">
        @for (palette of palettes; track palette.name) {
          <button type="button" class="ad-palette" [attr.aria-pressed]="activePalette() === palette.name" (click)="apply(palette)">
            <span class="ad-chips">
              @for (color of colors; track color.key) {<i [style.background]="palette.colors[color.key]"></i>}
            </span>
            {{ palette.name }}
          </button>
        }
      </div>
    </section>

    <section class="ad-card">
      <header><h2>Colores de la web</h2></header>
      <div class="ad-colors">
        @for (color of colors; track color.key) {
          <div class="ad-color">
            <label class="ad-color-swatch" [style.background]="c().theme[color.key]">
              <span class="sr-only">Elegir color {{ color.label }}</span>
              <input #picker type="color" [value]="c().theme[color.key]" (input)="set('theme.' + color.key, picker.value)">
            </label>
            <div class="ad-color-body">
              <strong>{{ color.label }}</strong>
              <small>{{ color.use }}</small>
              <input #code class="ad-input ad-hex" maxlength="7" spellcheck="false" [attr.aria-label]="'Código de ' + color.label"
                     [value]="c().theme[color.key]" (change)="setHex(color.key, code)">
            </div>
          </div>
        }
      </div>
    </section>

    @for (choice of fontChoices; track choice.key) {
      <section class="ad-card">
        <header><h2>{{ choice.label }}</h2></header>
        <div class="ad-fonts" role="group" [attr.aria-label]="choice.label">
          @for (font of fonts; track font.id) {
            <button type="button" class="ad-font" [attr.aria-pressed]="c().theme[choice.key] === font.id" (click)="set('theme.' + choice.key, font.id)">
              <span [style.fontFamily]="stack(font.id)">{{ choice.sample }}</span>
              <small>{{ font.id }}</small>
            </button>
          }
        </div>
      </section>
    }
  `,
})
export class AppearancePage extends EditorPage {
  protected readonly fonts = FONTS;
  protected readonly stack = fontStack;
  protected readonly colors = [
    { key: 'primary', label: 'Principal', use: 'Marca, enlaces y botón de la carta' },
    { key: 'accent', label: 'Acento', use: 'Botones de reserva y precios' },
    { key: 'highlight', label: 'Destacado', use: 'Frase de la portada y cinta' },
    { key: 'dark', label: 'Fondo', use: 'Fondo oscuro de toda la web' },
    { key: 'background', label: 'Texto claro', use: 'Títulos y textos sobre el fondo' },
  ] as const;
  protected readonly palettes = [
    { name: 'El Taita', colors: DEFAULT_CONTENT.theme },
    { name: 'Brasa', colors: { primary: '#FFB347', accent: '#E4451F', highlight: '#FFD166', dark: '#1A100C', background: '#FBF3EA' } },
    { name: 'Café', colors: { primary: '#C89B6D', accent: '#9C4A2F', highlight: '#E8B86D', dark: '#1F1610', background: '#F5EFE6' } },
    { name: 'Noche azul', colors: { primary: '#4CC9F0', accent: '#F72585', highlight: '#FFD166', dark: '#0D1226', background: '#F2F4FA' } },
  ];
  protected readonly fontChoices = [
    { key: 'headingFont', label: 'Letra de los títulos', sample: 'Sabor a fuego' },
    { key: 'bodyFont', label: 'Letra del texto', sample: 'Buenos momentos' },
  ] as const;

  protected readonly activePalette = computed(() => this.palettes.find(palette =>
    this.colors.every(({ key }) => palette.colors[key].toLowerCase() === this.c().theme[key].toLowerCase()))?.name);

  protected async apply(palette: (typeof this.palettes)[number]): Promise<void> {
    const accepted = await this.dialog.confirm({
      title: `¿Aplicar la paleta "${palette.name}"?`, text: 'Reemplaza los colores del borrador.', action: 'Aplicar', tone: 'primary',
    });
    if (accepted) {
      const { headingFont, bodyFont } = this.c().theme;
      this.set('theme', { ...palette.colors, headingFont, bodyFont });
      await this.dialog.saved('Paleta aplicada');
    }
  }

  protected setHex(key: string, field: HTMLInputElement): void {
    const value = field.value.trim().replace(/^#?/, '#');
    if (HEX.test(value)) {
      this.set(`theme.${key}`, value);
    } else {
      field.value = this.c().theme[key as 'primary'];
    }
  }
}
