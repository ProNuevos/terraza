import { inject } from '@angular/core';
import { ContentStore } from '../../core/content/content.store';
import { DialogService } from '../shared/dialog.service';
import { FormState } from '../shared/form-state';
import { move } from '../shared/list.utils';

export abstract class EditorPage {
  protected readonly store = inject(ContentStore);
  protected readonly dialog = inject(DialogService);
  protected readonly c = this.store.draft;

  protected set(path: string, value: unknown): void {
    const keys = path.split('.');
    const last = keys.pop()!;
    void this.store.update(draft => at(draft, keys)[last] = value);
  }

  protected setLines(path: string, value: string): void {
    this.set(path, value.split('\n'));
  }

  protected add(path: string, entry: unknown): void {
    void this.store.update(draft => (at(draft, path.split('.')) as unknown as unknown[]).push(entry));
    void this.dialog.saved('Agregado');
  }

  protected shift(path: string, index: number, delta: number): void {
    void this.store.update(draft => move(at(draft, path.split('.')) as unknown as unknown[], index, delta));
  }

  protected async removeAt(path: string, index: number, message: string): Promise<boolean> {
    if (await this.dialog.confirm({ title: message, text: 'La web no cambia hasta que publiques.', action: 'Borrar' })) {
      await this.store.update(draft => (at(draft, path.split('.')) as unknown as unknown[]).splice(index, 1));
      void this.dialog.saved('Borrado');
      return true;
    }
    return false;
  }

  protected async dismiss(form: FormState<object>): Promise<void> {
    if (!form.dirty() || await this.dialog.confirm({ title: '¿Descartar los cambios?', text: 'Lo que cambiaste no se guardó.', action: 'Descartar' })) {
      form.close();
    }
  }

  protected commit(form: FormState<object>, write: () => Promise<void>): void {
    if (form.dirty()) {
      void write();
      void this.dialog.saved('Cambios guardados');
    }
    form.close();
  }

  protected plain(html: string): string {
    return new DOMParser().parseFromString(html, 'text/html').body.textContent?.trim() ?? '';
  }
}

function at(source: object, keys: string[]): Record<string, unknown> {
  return keys.reduce((target, key) => target[key] as Record<string, unknown>, source as Record<string, unknown>);
}
