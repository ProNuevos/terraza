import { Component, inject } from '@angular/core';
import { Router, RouterOutlet } from '@angular/router';
import { PwaService } from './core/pwa/pwa.service';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet],
  host: { '(document:keydown)': 'onKey($event)' },
  template: '<router-outlet />',
})
export class App {
  private readonly router = inject(Router);

  constructor() {
    inject(PwaService);
  }

  protected onKey(event: KeyboardEvent): void {
    if (event.ctrlKey && event.altKey && event.code === 'KeyA') {
      event.preventDefault();
      this.router.navigateByUrl('/admin');
    }
  }
}
