import { Component, inject } from '@angular/core';
import { BackupService } from '../../core/content/backup.service';
import { ContentStore } from '../../core/content/content.store';
import { DialogService } from '../shared/dialog.service';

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
  `,
})
export class BackupPage {
  private readonly backup = inject(BackupService);
  private readonly store = inject(ContentStore);
  private readonly dialog = inject(DialogService);

  protected async download(): Promise<void> {
    try {
      const url = URL.createObjectURL(new Blob([await this.backup.export()], { type: 'application/json' }));
      const link = document.createElement('a');
      link.href = url;
      link.download = `respaldo-el-taita-${new Date().toISOString().slice(0, 10)}.json`;
      link.click();
      URL.revokeObjectURL(url);
      this.dialog.success('Respaldo descargado');
    } catch {
      this.dialog.error('No se pudo descargar', 'No se pudo leer todo lo guardado en este navegador.');
    }
  }

  protected async upload(event: Event): Promise<void> {
    const field = event.target as HTMLInputElement;
    const file = field.files?.[0];
    field.value = '';
    if (!file || !await this.dialog.confirm({ title: '¿Importar este respaldo?', text: 'El borrador actual se reemplazará por el del archivo.', action: 'Importar' })) {
      return;
    }
    try {
      await this.backup.import(await file.text());
      await this.dialog.saved('Respaldo importado. Revisalo y publicá.');
    } catch (error) {
      this.dialog.error('No se pudo importar', error instanceof Error ? error.message : 'El archivo no es un respaldo válido.');
    }
  }

  protected async restore(): Promise<void> {
    if (await this.dialog.confirm({ title: '¿Restaurar valores iniciales?', text: 'Se reemplazará el borrador por el contenido original.', action: 'Restaurar' })) {
      await this.store.restoreDefaults();
      await this.dialog.saved('Borrador restaurado. Publicá para aplicarlo.');
    }
  }
}
