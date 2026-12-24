import { inject } from '@angular/core';
import { ContentStore } from '../../core/content/content.store';
import { DialogService } from '../shared/dialog.service';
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

  protected async removeAt(path: string, index: number, message: string): Promise<void> {
    if (await this.dialog.confirm({ title: message, text: 'La web no cambia hasta que publiques.', action: 'Borrar' })) {
      await this.store.update(draft => (at(draft, path.split('.')) as unknown as unknown[]).splice(index, 1));
      await this.dialog.saved('Borrado');
    }
  }
}

function at(source: object, keys: string[]): Record<string, unknown> {
  return keys.reduce((target, key) => target[key] as Record<string, unknown>, source as Record<string, unknown>);
}
