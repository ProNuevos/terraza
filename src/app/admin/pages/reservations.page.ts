import { Component } from '@angular/core';
import { RichField } from '../shared/rich-field';
import { TextField } from '../shared/text-field';
import { EditorPage } from './editor-page';

@Component({
  imports: [TextField, RichField],
  template: `
    <section class="ad-card">
      <h2>Textos</h2>
      <app-rich-field label="Línea superior" [value]="c().reservations.kicker" (valueChange)="set('reservations.kicker', $event)" />
      <app-rich-field label="Título" [value]="c().reservations.title" (valueChange)="set('reservations.title', $event)" />
      <app-rich-field label="Introducción" [value]="c().reservations.intro" (valueChange)="set('reservations.intro', $event)" />
      <div class="ad-grid">
        <app-text-field label="Botón de envío" [value]="c().reservations.button" (valueChange)="set('reservations.button', $event)" />
        <app-text-field label="Nota bajo el botón" [value]="c().reservations.note" (valueChange)="set('reservations.note', $event)" />
      </div>
    </section>

    <section class="ad-card">
      <h2>Opciones del formulario</h2>
      <div class="ad-grid">
        <app-text-field label="Zonas (una por línea)" [rows]="6" [value]="c().reservations.areas.join('\\n')" (valueChange)="setLines('reservations.areas', $event)" />
        <app-text-field label="Cantidad de personas (una por línea)" [rows]="6" [value]="c().reservations.people.join('\\n')" (valueChange)="setLines('reservations.people', $event)" />
      </div>
    </section>

    <section class="ad-card">
      <h2>Mensaje de WhatsApp</h2>
      <app-text-field label="Plantilla" [rows]="12" [value]="c().reservations.messageTemplate" (valueChange)="set('reservations.messageTemplate', $event)"
                      hint="Se reemplazan: {negocio} {nombre} {fecha} {hora} {personas} {zona} {extras}" />
    </section>
  `,
})
export class ReservationsPage extends EditorPage {}
