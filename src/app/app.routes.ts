import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: 'login',
    loadComponent: () =>
      import('./pages/auth/auth-page.component').then((m) => m.AuthPageComponent),
  },
  {
    path: 'signup',
    loadComponent: () =>
      import('./pages/auth/auth-page.component').then((m) => m.AuthPageComponent),
  },
  {
    path: '',
    loadComponent: () =>
      import('./pages/home/home.component').then((m) => m.HomeComponent),
  },
  {
    path: 'search',
    loadComponent: () =>
      import('./pages/search/search.component').then((m) => m.SearchComponent),
  },
  {
    path: 'provider/:id',
    loadComponent: () =>
      import('./pages/provider-profile/provider-profile.component').then(
        (m) => m.ProviderProfileComponent
      ),
  },
  {
    path: 'become-provider',
    loadComponent: () =>
      import('./pages/become-provider/become-provider.component').then(
        (m) => m.BecomeProviderComponent
      ),
  },
  {
    path: 'dashboard',
    loadComponent: () =>
      import('./pages/customer-dashboard/customer-dashboard.component').then(
        (m) => m.CustomerDashboardComponent
      ),
  },
  {
    path: 'provider-dashboard',
    loadComponent: () =>
      import('./pages/provider-dashboard/provider-dashboard.component').then(
        (m) => m.ProviderDashboardComponent
      ),
  },
  {
    path: 'admin-dashboard',
    loadComponent: () =>
      import('./pages/admin-dashboard/admin-dashboard.component').then(
        (m) => m.AdminDashboardComponent
      ),
  },
  { path: '**', redirectTo: '' },
];
