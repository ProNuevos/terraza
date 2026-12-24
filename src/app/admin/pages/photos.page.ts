import { Component, inject, signal } from '@angular/core';
import { MediaItem, MediaLibrary } from '../../core/content/media.library';
import { ConfirmService } from '../shared/confirm';

@Component({
  template: `
    <section class="ad-card">
      <header>
        <h2>{{ media.items().length }} fotos subidas</h2>
        <label class="ad-btn ad-btn-primary ad-btn-small">
          {{ busy() ? 'Subiendo…' : 'Subir fotos' }}
          <input type="file" class="sr-only" multiple accept="image/jpeg,image/png,image/webp" [disabled]="busy()" (change)="upload($event)">
        </label>
      </header>
      @if (error()) {<p class="ad-error" role="alert">{{ error() }}</p>}
      <div class="ad-grid">
        @for (item of media.items(); track item.id) {
          <article class="ad-item ad-photo">
            <img [src]="item.url" [alt]="item.name" style="aspect-ratio:4/3;border-radius:.4rem">
            <p class="ad-muted" style="overflow-wrap:anywhere">{{ item.name }} · {{ media.isUsed(item.id) ? 'en uso' : 'sin usar' }}</p>
            <div class="ad-actions">
              <label class="ad-btn ad-btn-small">
                Reemplazar
                <input type="file" class="sr-only" accept="image/jpeg,image/png,image/webp" (change)="replace(item, $event)">
              </label>
              <button type="button" class="ad-btn ad-btn-small ad-btn-text-danger" [disabled]="media.isUsed(item.id)" (click)="remove(item)">Borrar</button>
            </div>
          </article>
        }
      </div>
      @if (!media.items().length) {
        <p class="ad-empty">Todavía no subiste fotos. Las que subas acá se pueden usar en cualquier sección.</p>
      }
    </section>
  `,
})
export class PhotosPage {
  protected readonly media = inject(MediaLibrary);
  private readonly confirm = inject(ConfirmService);
  protected readonly busy = signal(false);
  protected readonly error = signal('');

  protected async upload(event: Event): Promise<void> {
    await this.run(event, async files => {
      for (const file of files) {
        await this.media.upload(file);
      }
    });
  }

  protected async replace(item: MediaItem, event: Event): Promise<void> {
    await this.run(event, files => this.media.replace(item.id, files[0]));
  }

  protected async remove(item: MediaItem): Promise<void> {
    if (await this.confirm.ask(`¿Borrar la foto "${item.name}"?`)) {
      await this.attempt(() => this.media.remove(item.id));
    }
  }

  private async run(event: Event, action: (files: File[]) => Promise<void>): Promise<void> {
    const field = event.target as HTMLInputElement;
    const files = [...field.files ?? []];
    field.value = '';
    if (files.length) {
      await this.attempt(() => action(files));
    }
  }

  private async attempt(action: () => Promise<void>): Promise<void> {
    this.busy.set(true);
    this.error.set('');
    try {
      await action();
    } catch (error) {
      this.error.set(error instanceof Error ? error.message : 'No se pudo completar la operación.');
    } finally {
      this.busy.set(false);
    }
  }
}
