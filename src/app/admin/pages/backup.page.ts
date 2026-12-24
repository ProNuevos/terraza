import { Component, inject, signal } from '@angular/core';
import { BackupService } from '../../core/content/backup.service';
import { ContentStore } from '../../core/content/content.store';
import { ConfirmService } from '../shared/confirm';

@Component({
  template: `
    <section class="ad-card">
      <h2>Descargar respaldo</h2>
      <p class="ad-muted">Un archivo con los textos, la carta, los colores y las fotos subidas.</p>
      <div class="ad-actions"><button type="button" class="ad-btn ad-btn-primary" (click)="download()">Descargar respaldo</button></div>
    </section>
    <section class="ad-card">
      <h2>Importar respaldo</h2>
      <p class="ad-muted">Reemplaza el borrador. La web no cambia hasta que publiques.</p>
      <div class="ad-actions">
        <label class="ad-btn">
          Elegir archivo
          <input type="file" class="sr-only" accept="application/json,.json" (change)="upload($event)">
        </label>
      </div>
    </section>
    <section class="ad-card">
      <h2>Valores iniciales</h2>
      <p class="ad-muted">Vuelve el borrador al contenido original. Las fotos subidas no se borran.</p>
      <div class="ad-actions"><button type="button" class="ad-btn ad-btn-text-danger" (click)="restore()">Restaurar valores iniciales</button></div>
    </section>
    @if (message()) {<p class="ad-muted" role="status">{{ message() }}</p>}
    @if (error()) {<p class="ad-error" role="alert">{{ error() }}</p>}
  `,
})
export class BackupPage {
  private readonly backup = inject(BackupService);
  private readonly store = inject(ContentStore);
  private readonly confirm = inject(ConfirmService);
  protected readonly message = signal('');
  protected readonly error = signal('');

  protected async download(): Promise<void> {
    this.error.set('');
    const url = URL.createObjectURL(new Blob([await this.backup.export()], { type: 'application/json' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = `respaldo-el-taita-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
    this.message.set('Respaldo descargado.');
  }

  protected async upload(event: Event): Promise<void> {
    const field = event.target as HTMLInputElement;
    const file = field.files?.[0];
    field.value = '';
    if (!file || !await this.confirm.ask('El borrador actual se reemplazará por el del archivo.', 'Importar')) {
      return;
    }
    this.message.set('');
    this.error.set('');
    try {
      await this.backup.import(await file.text());
      this.message.set('Respaldo importado. Revisalo en la vista previa y publicá.');
    } catch (error) {
      this.error.set(error instanceof Error ? error.message : 'No se pudo importar el respaldo.');
    }
  }

  protected async restore(): Promise<void> {
    if (await this.confirm.ask('Se reemplazará el borrador por el contenido original.', 'Restaurar')) {
      await this.store.restoreDefaults();
      this.message.set('Borrador restaurado. Publicá para aplicarlo en la web.');
    }
  }
}
