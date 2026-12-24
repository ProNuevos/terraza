import { ApplicationConfig, inject, provideAppInitializer, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter } from '@angular/router';
import { routes } from './app.routes';
import { ContentRepository, LocalContentRepository } from './core/content/content.repository';
import { ContentStore } from './core/content/content.store';
import { MediaLibrary } from './core/content/media.library';
import { IndexedDbMediaStore, MediaStore } from './core/content/media.store';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes),
    { provide: ContentRepository, useClass: LocalContentRepository },
    { provide: MediaStore, useClass: IndexedDbMediaStore },
    provideAppInitializer(() => {
      const content = inject(ContentStore);
      const media = inject(MediaLibrary);
      return Promise.all([content.init(), media.init()]);
    }),
  ],
};
