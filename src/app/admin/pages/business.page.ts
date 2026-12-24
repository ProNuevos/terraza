import { Component } from '@angular/core';
import { ImageField } from '../shared/image-field';
import { RichField } from '../shared/rich-field';
import { TextField } from '../shared/text-field';
import { EditorPage } from './editor-page';

@Component({
  imports: [TextField, RichField, ImageField],
  template: `
    <section class="ad-card">
      <h2>Identidad</h2>
      <div class="ad-grid">
        <app-text-field label="Nombre del negocio" [value]="c().business.name" [maxlength]="60" (valueChange)="set('business.name', $event)" />
        <app-text-field label="Rubro o bajada" [value]="c().business.subtitle" [maxlength]="60" (valueChange)="set('business.subtitle', $event)" />
        <app-text-field label="Símbolo de moneda" [value]="c().business.currency" [maxlength]="5" (valueChange)="set('business.currency', $event)"
                        hint="Cambiarlo no convierte los precios." />
      </div>
      <app-image-field label="Logo" [value]="c().business.logo" (valueChange)="set('business.logo', $event)" />
    </section>

    <section class="ad-card">
      <h2>Contacto y horarios</h2>
      <div class="ad-grid">
        <app-text-field label="WhatsApp de reservas" type="tel" [value]="c().business.whatsapp" (valueChange)="set('business.whatsapp', $event)"
                        hint="Con código de país, solo números. Ej.: 59899123456" />
        <app-text-field label="Teléfono" type="tel" [value]="c().business.phone" (valueChange)="set('business.phone', $event)" />
        <app-text-field label="Correo" type="email" [value]="c().business.email" (valueChange)="set('business.email', $event)" hint="Si queda vacío no se muestra." />
        <app-text-field label="Dirección" [value]="c().business.address" (valueChange)="set('business.address', $event)" />
      </div>
      <app-text-field label="Horarios (una línea por día o rango)" [rows]="4" [value]="c().business.hours" (valueChange)="set('business.hours', $event)" />
    </section>

    <section class="ad-card">
      <h2>Pie de página</h2>
      <app-rich-field label="Frase del pie" [dark]="true" [value]="c().footer.tagline" (valueChange)="set('footer.tagline', $event)" />
      <div class="ad-grid">
        <app-text-field label="Título de horarios" [value]="c().footer.hoursTitle" (valueChange)="set('footer.hoursTitle', $event)" />
        <app-text-field label="Título de contacto" [value]="c().footer.contactTitle" (valueChange)="set('footer.contactTitle', $event)" />
        <app-text-field label="Botón de WhatsApp" [value]="c().footer.whatsappButton" (valueChange)="set('footer.whatsappButton', $event)" />
      </div>
      <app-text-field label="Texto legal" [value]="c().footer.legal" (valueChange)="set('footer.legal', $event)" />
    </section>

    <section class="ad-card">
      <h2>Buscadores</h2>
      <app-text-field label="Título de la pestaña" [value]="c().business.seoTitle" [maxlength]="70" (valueChange)="set('business.seoTitle', $event)" />
      <app-text-field label="Descripción" [rows]="3" [value]="c().business.seoDescription" [maxlength]="170" (valueChange)="set('business.seoDescription', $event)" />
    </section>
  `,
})
export class BusinessPage extends EditorPage {}
