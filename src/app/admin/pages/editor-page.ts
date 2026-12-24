import { inject } from '@angular/core';
import { ContentStore } from '../../core/content/content.store';
import { ConfirmService } from '../shared/confirm';
import { move } from '../shared/list.utils';

export abstract class EditorPage {
  protected readonly store = inject(ContentStore);
  protected readonly confirm = inject(ConfirmService);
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
  }

  protected shift(path: string, index: number, delta: number): void {
    void this.store.update(draft => move(at(draft, path.split('.')) as unknown as unknown[], index, delta));
  }

  protected async removeAt(path: string, index: number, message: string): Promise<void> {
    if (await this.confirm.ask(message)) {
      await this.store.update(draft => (at(draft, path.split('.')) as unknown as unknown[]).splice(index, 1));
    }
  }
}

function at(source: object, keys: string[]): Record<string, unknown> {
  return keys.reduce((target, key) => target[key] as Record<string, unknown>, source as Record<string, unknown>);
}
