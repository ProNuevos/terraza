import { Directive, effect, ElementRef, inject, input } from '@angular/core';
import { Html } from '../core/content/content.model';
import { sanitizeHtml } from '../core/content/sanitize';

@Directive({ selector: '[appRich]', host: { class: 'rich' } })
export class RichDirective {
  readonly appRich = input.required<Html>();
  readonly richInline = input(false);

  constructor() {
    const element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    effect(() => {
      let html = sanitizeHtml(this.appRich());
      if (this.richInline()) {
        html = html.replace(/<p(?=[\s>])/g, '<span data-block').replace(/<\/p>/g, '</span>');
      }
      element.innerHTML = html;
    });
  }
}
