import { Routes } from '@angular/router';
import { PublicSite } from './public-site/public-site';

export const routes: Routes = [
  { path: '', component: PublicSite },
  { path: 'admin', loadChildren: () => import('./admin/admin.routes').then(m => m.ADMIN_ROUTES) },
  { path: '**', redirectTo: '' },
];
