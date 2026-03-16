import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { LucideAngularModule, Mail, Lock } from 'lucide-angular';
import { UserService } from '../../services/user.service';
import { AuthUiService } from '../../services/auth-ui.service';
import { AuthNavigationService } from '../../services/auth-navigation.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, LucideAngularModule],
  template: `
    <div class="space-y-4">

      <!-- Error Message -->
      @if (errorMessage()) {
        <div class="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
          {{ errorMessage() }}
        </div>
      }

      <!-- Success Message -->
      @if (successMessage()) {
        <div class="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg text-sm">
          {{ successMessage() }}
        </div>
      }

      <!-- Email -->
      <div>
        <label class="block text-sm font-medium text-gray-700 mb-1">
          Email Address
        </label>
        <div class="relative">
          <div class="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
            <lucide-icon [img]="Mail" [size]="18"></lucide-icon>
          </div>
          <input
            type="email"
            [(ngModel)]="email"
            placeholder="you@example.com"
            class="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent" />
        </div>
      </div>

      <!-- Password -->
      <div>
        <label class="block text-sm font-medium text-gray-700 mb-1">
          Password
        </label>
        <div class="relative">
          <div class="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
            <lucide-icon [img]="Lock" [size]="18"></lucide-icon>
          </div>
          <input
            type="password"
            [(ngModel)]="password"
            placeholder="••••••••"
            class="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent" />
        </div>
      </div>

      <!-- Forgot Password -->
      <div class="text-right">
        <a href="#" class="text-sm text-blue-600 hover:text-blue-700">
          Forgot password?
        </a>
      </div>

      <!-- Login Button -->
      <button
        (click)="onLogin()"
        [disabled]="isLoading() || !email || !password"
        class="w-full bg-[var(--primary-color)] hover:bg-blue-700 text-white font-bold py-3 rounded-lg transition disabled:bg-gray-400 disabled:cursor-not-allowed">
        @if (isLoading()) {
          <span>Signing in...</span>
        } @else {
          <span>Sign In</span>
        }
      </button>

      <!-- Divider -->
      <!-- <div class="relative py-4">
        <div class="absolute inset-0 flex items-center">
          <div class="w-full border-t border-gray-300"></div>
        </div>
        <div class="relative flex justify-center text-sm">
          <span class="px-2 bg-white text-gray-500">Or continue with</span>
        </div>
      </div> -->

      <!-- Social Login -->
      <!-- <div class="grid grid-cols-2 gap-3">
        <button class="flex items-center justify-center gap-2 py-2 px-4 border border-gray-300 rounded-lg hover:bg-gray-50 transition">
          <img src="https://www.google.com/favicon.ico" alt="Google" class="w-5 h-5" />
          <span class="text-sm font-medium">Google</span>
        </button>
        <button class="flex items-center justify-center gap-2 py-2 px-4 border border-gray-300 rounded-lg hover:bg-gray-50 transition">
          <img src="https://www.facebook.com/favicon.ico" alt="Facebook" class="w-5 h-5" />
          <span class="text-sm font-medium">Facebook</span>
        </button>
      </div> -->

    </div>
  `
})
export class LoginComponent {
  readonly Mail = Mail;
  readonly Lock = Lock;

  userService = inject(UserService);
  authUi = inject(AuthUiService);
  authNav = inject(AuthNavigationService);
  private router = inject(Router);

  email = '';
  password = '';
  isLoading = signal(false);
  errorMessage = signal('');
  successMessage = signal('');

  onLogin() {
    if (!this.email || !this.password) {
      this.errorMessage.set('Please enter both email and password');
      return;
    }

    this.isLoading.set(true);
    this.errorMessage.set('');
    this.successMessage.set('');

    this.userService.login({ email: this.email, password: this.password })
      .subscribe({
        next: (user) => {
          if (user && user.id) {
            // Update user state and store in localStorage
            this.userService.updateUserState(user);

            this.successMessage.set('Login successful!');

            // Close the overlay and navigate
            setTimeout(() => {
              this.authUi.close();
              const returnUrl = this.authUi.returnUrl();
              this.authUi.returnUrl.set(null);
              if (returnUrl) {
                this.router.navigate([returnUrl]);
              } else {
                this.authNav.navigateToDashboard(user);
              }
              this.isLoading.set(false);
            }, 500);
          } else {
            this.errorMessage.set('Invalid email or password');
            this.isLoading.set(false);
          }
        },
        error: (error) => {
          console.error('Login error:', error);
          this.errorMessage.set(
            error?.error?.message || 'Login failed. Please check your credentials.'
          );
          this.isLoading.set(false);
        }
      });
  }
}
