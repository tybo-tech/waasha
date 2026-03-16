import { Routes } from '@angular/router';

export const routes: Routes = [
  // Public routes (Home Shell)

  // Fallback route
  {
    path: '**',
    redirectTo: '',
  },
];
