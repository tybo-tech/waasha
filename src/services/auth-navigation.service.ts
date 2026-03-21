import { Injectable, inject } from '@angular/core';
import { Router } from '@angular/router';
import { UserService } from './user.service';
import { User } from '../models/User';

@Injectable({ providedIn: 'root' })
export class AuthNavigationService {
  private router = inject(Router);
  private userService = inject(UserService);

  /**
   * Navigate user to their appropriate dashboard based on role
   */
  navigateToDashboard(user: User): void {
    if (!user || !user.id) {
      console.warn('No valid user to navigate');
      return;
    }

    switch (user.role) {
      case 'admin':
      case 'super':
        this.router.navigate(['/admin-dashboard']);
        break;
      case 'service_provider':
        this.router.navigate(['/provider-dashboard']);
        break;
      case 'client':
        this.router.navigate(['/dashboard']);
        break;
      default:
        console.warn('Unknown user role:', user.role);
        this.router.navigate(['/']);
    }
  }

  /**
   * Check if user is logged in and redirect to dashboard
   * Call this on app initialization
   * Only redirects if user is on the landing page
   */
  checkAndRedirectIfLoggedIn(): void {
    const user = this.userService.getUser;

    if (user && user.id) {
      const currentUrl = this.router.url;

      // Only redirect if on landing page or root
      if (currentUrl === '/' || currentUrl === '') {
        // User is logged in and on landing page, redirect to their dashboard
        this.navigateToDashboard(user);
      }
      // If they're already on their dashboard or another protected route, let them stay
    }
  }
}
