import { Routes } from '@angular/router';

export const routes: Routes = [
  // Public routes (Home Shell)
  {
    path: '',
    loadComponent: () =>
      import('./pages/landing/landing.component').then(m => m.LandingComponent),
  },

  // Fallback route
  {
    path: '**',
    redirectTo: '',
  },
];
