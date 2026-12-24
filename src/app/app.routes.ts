import { Routes } from '@angular/router';
import { PublicSite } from './public-site/public-site';

export const routes: Routes = [
  { path: '', component: PublicSite },
  { path: '**', redirectTo: '' },
];
