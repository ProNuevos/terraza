import { Routes } from '@angular/router';
import { authGuard } from '../core/auth/auth.guard';
import { AdminShell } from './admin-shell';

export const ADMIN_ROUTES: Routes = [
  { path: 'login', loadComponent: () => import('./login/login.page').then(m => m.LoginPage) },
  {
    path: '',
    component: AdminShell,
    canActivate: [authGuard],
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'negocio' },
      { path: 'negocio', loadComponent: () => import('./pages/business.page').then(m => m.BusinessPage) },
      { path: 'apariencia', loadComponent: () => import('./pages/appearance.page').then(m => m.AppearancePage) },
      { path: 'portada', loadComponent: () => import('./pages/hero.page').then(m => m.HeroPage) },
      { path: 'nosotros', loadComponent: () => import('./pages/about.page').then(m => m.AboutPage) },
      { path: 'carta', loadComponent: () => import('./pages/menu.page').then(m => m.MenuPage) },
      { path: 'ambiente', loadComponent: () => import('./pages/gallery.page').then(m => m.GalleryPage) },
      { path: 'reservas', loadComponent: () => import('./pages/reservations.page').then(m => m.ReservationsPage) },
      { path: 'fotos', loadComponent: () => import('./pages/photos.page').then(m => m.PhotosPage) },
      { path: 'secciones', loadComponent: () => import('./pages/sections.page').then(m => m.SectionsPage) },
      { path: 'respaldo', loadComponent: () => import('./pages/backup.page').then(m => m.BackupPage) },
      { path: '**', redirectTo: 'negocio' },
    ],
  },
];
