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
    const result = await this.modal(tone, {
      titleText: title,
      text,
      icon: tone === 'danger' ? 'warning' : 'question',
      showCancelButton: true,
      confirmButtonText: action,
      cancelButtonText: 'Cancelar',
      reverseButtons: true,
      focusCancel: tone === 'danger',
    });
    return result.isConfirmed;
  }

  success(title: string): void {
    if (Swal.isVisible() && !Swal.getPopup()?.classList.contains('swal2-toast')) {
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
      target: document.querySelector<HTMLElement>('dialog[open]') ?? document.body,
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
