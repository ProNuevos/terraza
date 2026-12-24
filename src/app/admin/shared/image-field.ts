import { Component, ElementRef, inject, input, output, signal, viewChild } from '@angular/core';
import { BUILTIN_IMAGES, ImageRef } from '../../core/content/content.model';
import { MediaLibrary } from '../../core/content/media.library';
import { TextField } from './text-field';

@Component({
  selector: 'app-image-field',
  imports: [TextField],
  templateUrl: './image-field.html',
  host: { class: 'block' },
})
export class ImageField {
  readonly label = input.required<string>();
  readonly value = input.required<ImageRef>();
  readonly alt = input<string | null>(null);
  readonly valueChange = output<ImageRef>();
  readonly altChange = output<string>();

  protected readonly media = inject(MediaLibrary);
  protected readonly builtin = BUILTIN_IMAGES;
  protected readonly error = signal('');
  protected readonly busy = signal(false);
  protected readonly open = signal(false);
  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');

  protected show(): void {
    this.error.set('');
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
      this.error.set(error instanceof Error ? error.message : 'No se pudo subir la imagen.');
    } finally {
      this.busy.set(false);
    }
  }
}
