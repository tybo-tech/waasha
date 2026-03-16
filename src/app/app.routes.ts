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

  // Admin (with child routes)
  {
    path: 'admin',
    loadComponent: () =>
      import('./pages/admin/admin-shell.component').then(m => m.AdminShellComponent),
    children: [
      {
        path: '',
        pathMatch: 'full',
        loadComponent: () =>
          import('./pages/admin/overview/admin-overview.component').then(m => m.AdminOverviewComponent),
      },
      {
        path: 'users',
        loadComponent: () =>
          import('./pages/admin/users/users-list.component').then(m => m.UsersListComponent),
      },
      {
        path: 'providers',
        loadComponent: () =>
          import('./pages/admin/providers/providers-list.component').then(m => m.ProvidersListComponent),
      },
      {
        path: 'providers/:id',
        loadComponent: () =>
          import('./pages/admin/providers/provider-detail.component').then(m => m.ProviderDetailComponent),
      },
      {
        path: 'categories',
        loadComponent: () =>
          import('./pages/admin/categories/categories-list.component').then(m => m.CategoriesListComponent),
      },
      {
        path: 'bookings',
        loadComponent: () =>
          import('./pages/admin/bookings/admin-bookings.component').then(m => m.AdminBookingsComponent),
      },
    ],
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
