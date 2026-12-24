import { Component, input, output } from '@angular/core';

@Component({
  selector: 'app-text-field',
  template: `
    <label class="ad-field">
      <span>{{ label() }}</span>
      @if (rows()) {
        <textarea class="ad-input" [rows]="rows()" [value]="value()" (input)="emit($event)"></textarea>
      } @else {
        <input class="ad-input" [type]="type()" [value]="value()" [attr.maxlength]="maxlength()"
               [attr.min]="type() === 'number' ? 0 : null"
               (input)="type() === 'number' || emit($event)" (change)="type() === 'number' && emit($event)">
      }
      @if (hint()) {<small>{{ hint() }}</small>}
    </label>
  `,
  host: { class: 'block' },
})
export class TextField {
  readonly label = input.required<string>();
  readonly value = input.required<string | number>();
  readonly type = input<'text' | 'number' | 'email' | 'tel' | 'color'>('text');
  readonly rows = input(0);
  readonly maxlength = input(2000);
  readonly hint = input('');
  readonly valueChange = output<string>();

  protected emit(event: Event): void {
    this.valueChange.emit((event.target as HTMLInputElement).value);
  }
}
