import { signal } from '@angular/core';

export class FormState<T extends object> {
  private readonly state = signal<T | null>(null);
  private initial = '';
  readonly value = this.state.asReadonly();

  open(value: T): void {
    this.initial = JSON.stringify(value);
    this.state.set(structuredClone(value));
  }

  patch(changes: Partial<T>): void {
    this.state.update(current => current && { ...current, ...changes });
  }

  dirty(): boolean {
    return !!this.state() && JSON.stringify(this.state()) !== this.initial;
  }

  close(): void {
    this.state.set(null);
  }
}
