import { Routes } from '@angular/router';

export const routes: Routes = [
  // Landing
  {
    path: '',
    loadComponent: () =>
      import('./pages/landing/landing.component').then(m => m.LandingComponent),
  },

  // Pricing
  {
    path: 'pricing',
    loadComponent: () =>
      import('./pages/pricing/pricing.component').then(m => m.PricingComponent),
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
      {
        path: 'services',
        loadComponent: () =>
          import('./pages/admin/services/admin-services.component').then(m => m.AdminServicesComponent),
      },
      {
        path: 'website-settings',
        loadComponent: () =>
          import('./pages/admin/website-settings/website-settings.component').then(m => m.WebsiteSettingsComponent),
      },
      {
        path: 'payment-settings',
        loadComponent: () =>
          import('./pages/admin/payment-settings/payment-settings.component').then(m => m.PaymentSettingsComponent),
      },
      {
        path: 'notification-settings',
        loadComponent: () =>
          import('./pages/admin/notification-settings/notification-settings.component').then(m => m.NotificationSettingsComponent),
      },
    ],
  },
  // Provider (with child routes)
  {
    path: 'provider',
    loadComponent: () =>
      import('./pages/provider/provider-shell.component').then(m => m.ProviderShellComponent),
    children: [
      {
        path: '',
        pathMatch: 'full',
        loadComponent: () =>
          import('./pages/provider/overview/provider-overview.component').then(m => m.ProviderOverviewComponent),
      },
      {
        path: 'services',
        loadComponent: () =>
          import('./pages/provider/services/provider-services.component').then(m => m.ProviderServicesComponent),
      },
      {
        path: 'bookings',
        loadComponent: () =>
          import('./pages/provider/bookings/provider-bookings.component').then(m => m.ProviderBookingsComponent),
      },
      {
        path: 'settings',
        loadComponent: () =>
          import('./pages/provider/settings/provider-settings.component').then(m => m.ProviderSettingsComponent),
      },
    ],
  },

  // Customer (with child routes)
  {
    path: 'customer',
    loadComponent: () =>
      import('./pages/customer/customer-shell.component').then(m => m.CustomerShellComponent),
    children: [
      {
        path: '',
        pathMatch: 'full',
        loadComponent: () =>
          import('./pages/customer/discover/customer-discover.component').then(m => m.CustomerDiscoverComponent),
      },
      {
        path: 'bookings',
        loadComponent: () =>
          import('./pages/customer/bookings/customer-bookings.component').then(m => m.CustomerBookingsComponent),
      },
      {
        path: 'reviews',
        loadComponent: () =>
          import('./pages/customer/reviews/customer-reviews.component').then(m => m.CustomerReviewsComponent),
      },
      {
        path: 'profile',
        loadComponent: () =>
          import('./pages/customer/profile/customer-profile.component').then(m => m.CustomerProfileComponent),
      },
      {
        path: 'payment/:id',
        loadComponent: () =>
          import('./pages/customer/payment/payment.component').then(m => m.PaymentComponent),
      },
      {
        path: 'payment-callback/:id',
        loadComponent: () =>
          import('./pages/customer/payment-callback/payment-callback.component').then(m => m.PaymentCallbackComponent),
      },
      {
        path: 'payment-success/:id',
        loadComponent: () =>
          import('./pages/customer/payment-success/payment-success.component').then(m => m.PaymentSuccessComponent),
      },
    ],
  },

  // Fallback
  {
    path: '**',
    redirectTo: '',
  },
];
