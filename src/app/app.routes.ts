import { Routes } from '@angular/router';

export const routes: Routes = [
  // Landing
  {
    path: '',
    loadComponent: () =>
      import('./pages/landing/landing.component').then(m => m.LandingComponent),
  },

  // Auth pages
  {
    path: 'login',
    loadComponent: () =>
      import('./pages/auth/auth-page.component').then(m => m.AuthPageComponent),
  },
  {
    path: 'signup',
    loadComponent: () =>
      import('./pages/auth/auth-page.component').then(m => m.AuthPageComponent),
  },

  // Dashboards
  {
    path: 'admin',
    loadComponent: () =>
      import('./pages/admin/admin-dashboard.component').then(m => m.AdminDashboardComponent),
  },
  {
    path: 'provider',
    loadComponent: () =>
      import('./pages/provider/provider-dashboard.component').then(m => m.ProviderDashboardComponent),
  },
  {
    path: 'customer',
    loadComponent: () =>
      import('./pages/customer/customer-dashboard.component').then(m => m.CustomerDashboardComponent),
  },

  // Fallback
  {
    path: '**',
    redirectTo: '',
  },
];
