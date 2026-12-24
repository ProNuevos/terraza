import { Component, inject, signal } from '@angular/core';
import { MediaItem, MediaLibrary } from '../../core/content/media.library';
import { Album } from '../shared/album';
import { DialogService } from '../shared/dialog.service';

@Component({
  imports: [Album],
  template: `
    <section class="ad-card">
      <header>
        <h2>{{ media.items().length }} fotos subidas</h2>
        <label class="ad-btn ad-btn-primary ad-btn-small">
          {{ busy() ? 'Subiendo…' : 'Subir fotos' }}
          <input type="file" class="sr-only" multiple accept="image/jpeg,image/png,image/webp" [disabled]="busy()" (change)="upload($event)">
        </label>
      </header>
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

    <section class="ad-card">
      <h2>Álbum de platos</h2>
      <p class="ad-muted">Fotos de referencia para tus platos. Se eligen desde "Cambiar foto" en cada producto.</p>
      <app-album [selectable]="false" />
    </section>
  `,
})
export class PhotosPage {
  protected readonly media = inject(MediaLibrary);
  private readonly dialog = inject(DialogService);
  protected readonly busy = signal(false);

  protected async upload(event: Event): Promise<void> {
    await this.run(event, 'Fotos subidas', async files => {
      for (const file of files) {
        await this.media.upload(file);
      }
    });
  }

  protected async replace(item: MediaItem, event: Event): Promise<void> {
    await this.run(event, 'Foto reemplazada', files => this.media.replace(item.id, files[0]));
  }

  protected async remove(item: MediaItem): Promise<void> {
    if (await this.dialog.confirm({ title: '¿Borrar esta foto?', text: item.name, action: 'Borrar' })) {
      await this.attempt('Foto borrada', () => this.media.remove(item.id));
    }
  }

  private async run(event: Event, done: string, action: (files: File[]) => Promise<void>): Promise<void> {
    const field = event.target as HTMLInputElement;
    const files = [...field.files ?? []];
    field.value = '';
    if (files.length) {
      await this.attempt(done, () => action(files));
    }
  }

  private async attempt(done: string, action: () => Promise<void>): Promise<void> {
    this.busy.set(true);
    try {
      await action();
      this.dialog.success(done);
    } catch (error) {
      this.dialog.error('No se pudo completar', error instanceof Error ? error.message : 'Probá de nuevo.');
    } finally {
      this.busy.set(false);
    }
  }
}
