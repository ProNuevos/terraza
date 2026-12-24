import { Component, ElementRef, effect, inject, Injectable, signal, viewChild } from '@angular/core';

interface Request {
  message: string;
  action: string;
  resolve(accepted: boolean): void;
}

@Injectable({ providedIn: 'root' })
export class ConfirmService {
  readonly request = signal<Request | null>(null);

  ask(message: string, action = 'Borrar'): Promise<boolean> {
    return new Promise(resolve => this.request.set({ message, action, resolve }));
  }

  answer(accepted: boolean): void {
    this.request()?.resolve(accepted);
    this.request.set(null);
  }
}

@Component({
  selector: 'app-confirm',
  template: `
    <dialog #dialog class="ad-dialog ad-confirm" (cancel)="$event.preventDefault(); service.answer(false)">
      @if (service.request(); as request) {
        <p>{{ request.message }}</p>
        <div class="ad-actions">
          <button type="button" class="ad-btn" (click)="service.answer(false)">Cancelar</button>
          <button type="button" class="ad-btn ad-btn-danger" (click)="service.answer(true)">{{ request.action }}</button>
        </div>
      }
    </dialog>
  `,
})
export class ConfirmDialog {
  protected readonly service = inject(ConfirmService);
  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');

  constructor() {
    effect(() => {
      const element = this.dialog().nativeElement;
      if (this.service.request()) {
        element.showModal?.();
      } else {
        element.close?.();
      }
    });
  }
}
