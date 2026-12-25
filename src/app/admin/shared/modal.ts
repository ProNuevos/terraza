import { afterNextRender, Component, DestroyRef, ElementRef, inject, input, output, viewChild } from '@angular/core';

@Component({
  selector: 'app-modal',
  template: `
    <dialog #dialog class="ad-dialog ad-modal" [attr.aria-label]="heading()"
            (keydown.escape)="escape($event)" (cancel)="cancelled($event)" (close)="closed($event)">
      <header>
        <h3>{{ heading() }}</h3>
        <button type="button" class="ad-btn ad-btn-ghost ad-modal-close" aria-label="Cerrar" (click)="dismiss.emit()">✕</button>
      </header>
      <div class="ad-modal-body"><ng-content /></div>
      <footer>
        <button type="button" class="ad-btn ad-modal-cancel" (click)="dismiss.emit()">Cancelar</button>
        <button type="button" class="ad-btn ad-btn-primary ad-modal-save" [disabled]="!canSave()" (click)="save.emit()">Guardar</button>
      </footer>
    </dialog>
  `,
  styles: `
    .ad-modal { width: min(42rem, calc(100vw - 2rem)); max-width: none; max-height: min(90dvh, 52rem); padding: 0; overflow: hidden; color: var(--a-text);
      border-color: color-mix(in srgb, var(--a-green) 28%, var(--a-line)); box-shadow: 0 40px 90px -25px #000, 0 0 50px -28px var(--a-green); }
    .ad-modal[open] { display: flex; flex-direction: column; animation: ad-modal-in .28s cubic-bezier(.2, .9, .3, 1.1); }
    @keyframes ad-modal-in { from { opacity: 0; transform: translateY(1.5rem) scale(.97); } }
    header { display: flex; flex: none; align-items: center; justify-content: space-between; gap: 1rem; padding: .9rem 1rem .9rem 1.35rem;
      border-bottom: 1px solid var(--a-line); background: radial-gradient(60% 160% at 0 0, color-mix(in srgb, var(--a-green) 13%, transparent), transparent); }
    h3 { font-family: 'Fraunces', Georgia, serif; font-size: 1.2rem; font-weight: 700; }
    .ad-modal-body { display: grid; flex: 1; grid-template-columns: minmax(0, 1fr); align-content: start; gap: 1.1rem; min-height: 0; overflow-y: auto; overscroll-behavior: contain; padding: 1.35rem; }
    footer { display: flex; flex: none; flex-wrap: wrap; justify-content: flex-end; gap: .6rem; padding: .9rem 1.35rem calc(.9rem + env(safe-area-inset-bottom));
      border-top: 1px solid var(--a-line); background: var(--a-bg); box-shadow: 0 -16px 24px -20px #000; }
    .ad-modal-save, .ad-modal-cancel { min-width: 7.5rem; min-height: 2.75rem; }
    @media (max-width: 639px) {
      .ad-modal { width: 100%; height: 100dvh; max-height: 100dvh; margin: 0; border: 0; border-radius: 0; }
      .ad-modal-body { padding: 1rem; }
      footer { padding-inline: 1rem; }
      .ad-modal-save, .ad-modal-cancel { flex: 1; min-width: 0; }
    }
    @media (prefers-reduced-motion: reduce) { .ad-modal[open] { animation: none; } }
  `,
})
export class Modal {
  readonly heading = input.required<string>();
  readonly canSave = input(true);
  readonly save = output<void>();
  readonly dismiss = output<void>();
  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');

  constructor() {
    afterNextRender(() => this.dialog().nativeElement.showModal?.());
    inject(DestroyRef).onDestroy(() => this.dialog().nativeElement.close?.());
  }

  // The photo picker and SweetAlert live inside this dialog and handle their own Escape.
  protected escape(event: Event): void {
    const target = event.target as Element;
    if (target.closest('dialog') !== this.dialog().nativeElement || target.closest('.swal2-container')) {
      return;
    }
    event.preventDefault();
    this.dismiss.emit();
  }

  protected cancelled(event: Event): void {
    // A dismissed file chooser also bubbles a "cancel" event from the input.
    if (event.target !== this.dialog().nativeElement) {
      return;
    }
    event.preventDefault();
    if (!this.dialog().nativeElement.querySelector('.swal2-container')) {
      this.dismiss.emit();
    }
  }

  // The browser may close it on its own (back gesture, repeated Escape): reopen and ask.
  protected closed(event: Event): void {
    if (event.target === this.dialog().nativeElement && this.dialog().nativeElement.isConnected) {
      this.dialog().nativeElement.showModal?.();
      this.dismiss.emit();
    }
  }
}
