import { inject, Injectable } from '@angular/core';
import Swal, { SweetAlertOptions } from 'sweetalert2';
import { ContentStore } from '../../core/content/content.store';

export interface ConfirmOptions {
  title: string;
  text?: string;
  action: string;
  tone?: 'primary' | 'danger';
}

@Injectable({ providedIn: 'root' })
export class DialogService {
  private readonly store = inject(ContentStore);

  async confirm({ title, text, action, tone = 'danger' }: ConfirmOptions): Promise<boolean> {
    let gone!: () => void;
    // Callers may remove the <dialog> hosting this alert, so wait until it has left the DOM.
    const closed = new Promise<void>(resolve => gone = resolve);
    const result = await this.modal(tone, {
      didDestroy: () => gone(),
      titleText: title,
      text,
      icon: tone === 'danger' ? 'warning' : 'question',
      showCancelButton: true,
      confirmButtonText: action,
      cancelButtonText: 'Cancelar',
      reverseButtons: true,
      focusCancel: tone === 'danger',
    });
    await closed;
    return result.isConfirmed;
  }

  success(title: string): void {
    const open = Swal.isVisible() ? Swal.getPopup() : null;
    // A confirm that is still playing its exit animation counts as visible, but must not swallow the toast.
    if (open && !open.matches('.swal2-toast, .tx-out')) {
      return;
    }
    void Swal.fire({
      toast: true,
      position: 'top',
      icon: 'success',
      titleText: title,
      showConfirmButton: false,
      timer: 2600,
      timerProgressBar: true,
      customClass: { popup: 'tx-toast' },
    });
  }

  error(title: string, text: string): void {
    void this.modal('danger', { titleText: title, text, icon: 'error', confirmButtonText: 'Entendido' });
  }

  async saved(title: string): Promise<void> {
    if (await this.store.settled()) {
      this.success(title);
    } else {
      this.error('No se pudo guardar', this.store.error());
    }
  }

  private modal(tone: 'primary' | 'danger', options: SweetAlertOptions) {
    return Swal.fire({
      ...options,
      // A modal <dialog> sits in the top layer: anything appended to <body> would hide behind it.
      target: [...document.querySelectorAll<HTMLElement>('dialog[open]')].pop() ?? document.body,
      buttonsStyling: false,
      heightAuto: false,
      customClass: {
        popup: `tx-popup tx-${tone}`,
        confirmButton: 'tx-btn tx-confirm',
        cancelButton: 'tx-btn tx-cancel',
      },
      showClass: { popup: 'tx-in', backdrop: 'swal2-backdrop-show' },
      hideClass: { popup: 'tx-out', backdrop: 'swal2-backdrop-hide' },
    } as SweetAlertOptions);
  }
}
