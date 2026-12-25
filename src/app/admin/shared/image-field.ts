import { Component, ElementRef, inject, input, output, signal, viewChild } from '@angular/core';
import { ImageRef } from '../../core/content/content.model';
import { MediaLibrary } from '../../core/content/media.library';
import { DialogService } from './dialog.service';
import { TextField } from './text-field';
import { Album } from './album';

@Component({
  selector: 'app-image-field',
  imports: [TextField, Album],
  templateUrl: './image-field.html',
  host: { class: 'block' },
})
export class ImageField {
  readonly label = input.required<string>();
  readonly value = input.required<ImageRef>();
  readonly alt = input<string | null>(null);
  readonly announce = input(true);
  readonly valueChange = output<ImageRef>();
  readonly altChange = output<string>();

  protected readonly media = inject(MediaLibrary);
  private readonly dialogs = inject(DialogService);
  protected readonly busy = signal(false);
  protected readonly open = signal(false);
  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');

  protected show(): void {
    this.open.set(true);
    this.dialog().nativeElement.showModal?.();
  }

  protected close(): void {
    this.dialog().nativeElement.close?.();
    this.open.set(false);
  }

  protected pick(ref: ImageRef): void {
    this.valueChange.emit(ref);
    this.close();
    if (this.announce()) {
      void this.dialogs.saved('Foto cambiada');
    }
  }

  protected async remove(): Promise<void> {
    if (await this.dialogs.confirm({ title: '¿Quitar esta foto?', text: this.label(), action: 'Quitar' })) {
      this.valueChange.emit('');
      if (this.announce()) {
        await this.dialogs.saved('Foto quitada');
      }
    }
  }

  protected async upload(event: Event): Promise<void> {
    const field = event.target as HTMLInputElement;
    const file = field.files?.[0];
    field.value = '';
    if (!file) {
      return;
    }
    this.busy.set(true);
    try {
      this.pick(await this.media.upload(file));
    } catch (error) {
      this.dialogs.error('No se pudo subir la foto', error instanceof Error ? error.message : 'Probá con otra imagen.');
    } finally {
      this.busy.set(false);
    }
  }
}
