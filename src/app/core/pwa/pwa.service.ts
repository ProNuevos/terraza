import { inject, Injectable, isDevMode, signal } from '@angular/core';
import { DOCUMENT } from '@angular/common';
import { NavigationEnd, Router } from '@angular/router';

interface InstallPrompt extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export const isAdminUrl = (url: string) => /^\/admin(\/|\?|#|$)/.test(url);

@Injectable({ providedIn: 'root' })
export class PwaService {
  private readonly document = inject(DOCUMENT);
  private prompt?: InstallPrompt;
  readonly canInstall = signal(false);
  readonly iosHint = /iphone|ipad|ipod/i.test(navigator.userAgent) && !(navigator as { standalone?: boolean }).standalone;

  constructor() {
    window.addEventListener('beforeinstallprompt', event => {
      event.preventDefault();
      this.prompt = event as InstallPrompt;
      this.canInstall.set(true);
    });
    window.addEventListener('appinstalled', () => this.canInstall.set(false));
    inject(Router).events.subscribe(event => {
      if (event instanceof NavigationEnd) {
        this.apply(event.urlAfterRedirects);
      }
    });
  }

  async install(): Promise<void> {
    await this.prompt?.prompt();
    await this.prompt?.userChoice;
    this.prompt = undefined;
    this.canInstall.set(false);
  }

  apply(url: string): void {
    const head = this.document.head;
    const tags = head.querySelectorAll('[data-pwa]');
    if (!isAdminUrl(url)) {
      tags.forEach(tag => tag.remove());
      return;
    }
    if (tags.length) {
      return;
    }
    this.append('link', { rel: 'manifest', href: '/admin.webmanifest' });
    this.append('link', { rel: 'apple-touch-icon', href: '/icons/apple-180.png' });
    this.append('meta', { name: 'theme-color', content: '#141a12' });
    this.append('meta', { name: 'apple-mobile-web-app-title', content: 'Taita Admin' });
    if (!isDevMode() && 'serviceWorker' in navigator) {
      navigator.serviceWorker.register('/ngsw-worker.js', { scope: '/admin' }).catch(() => {});
    }
  }

  private append(name: 'link' | 'meta', attributes: Record<string, string>): void {
    const element = this.document.createElement(name);
    Object.entries({ ...attributes, 'data-pwa': '' }).forEach(([key, value]) => element.setAttribute(key, value));
    this.document.head.appendChild(element);
  }
}
