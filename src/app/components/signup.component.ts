import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { LucideAngularModule, Mail, Lock, User as UserIcon, Phone } from 'lucide-angular';
import { UserService } from '../../services/user.service';
import { AuthUiService } from '../../services/auth-ui.service';
import { User, initUser } from '../../models/User';
import { CollectionNames } from '../../models/ICollection';
import { AuthNavigationService } from '../../services/auth-navigation.service';

@Component({
  selector: 'app-signup',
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

      <!-- Full Name -->
      <div>
        <label class="block text-sm font-medium text-gray-700 mb-1">
          Full Name
        </label>
        <div class="relative">
          <div class="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
            <lucide-icon [img]="UserIcon" [size]="18"></lucide-icon>
          </div>
          <input
            type="text"
            [(ngModel)]="fullName"
            placeholder="John Doe"
            class="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent" />
        </div>
      </div>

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

      <!-- Phone -->
      <div>
        <label class="block text-sm font-medium text-gray-700 mb-1">
          Phone Number
        </label>
        <div class="relative">
          <div class="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
            <lucide-icon [img]="Phone" [size]="18"></lucide-icon>
          </div>
          <input
            type="tel"
            [(ngModel)]="phone"
            placeholder="+27 83 234 7160"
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

      <!-- Terms -->
      <div class="flex items-start gap-2">
        <input
          type="checkbox"
          [(ngModel)]="agreedToTerms"
          id="terms"
          class="mt-1" />
        <label for="terms" class="text-sm text-gray-600">
          I agree to the <a href="#" class="text-blue-600 hover:text-blue-700">Terms of Service</a> and <a href="#" class="text-blue-600 hover:text-blue-700">Privacy Policy</a>
        </label>
      </div>

      <!-- Signup Button -->
      <button
        (click)="onSignup()"
        [disabled]="!agreedToTerms || !fullName || !email || !password || !phone || isLoading()"
        class="w-full bg-[var(--primary-color)] hover:bg-blue-700 text-white font-bold py-3 rounded-lg transition disabled:bg-gray-300 disabled:cursor-not-allowed">
        @if (isLoading()) {
          <span>Creating Account...</span>
        } @else {
          <span>Create Account</span>
        }
      </button>

      <!-- Divider -->
      <!-- <div class="relative py-4">
        <div class="absolute inset-0 flex items-center">
          <div class="w-full border-t border-gray-300"></div>
        </div>
        <div class="relative flex justify-center text-sm">
          <span class="px-2 bg-white text-gray-500">Or sign up with</span>
        </div>
      </div> -->

      <!-- Social Signup -->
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
export class SignupComponent {
  readonly Mail = Mail;
  readonly Lock = Lock;
  readonly UserIcon = UserIcon;
  readonly Phone = Phone;

  userService = inject(UserService);
  authUi = inject(AuthUiService);
  authNav = inject(AuthNavigationService);
  private router = inject(Router);

  fullName = '';
  email = '';
  phone = '';
  password = '';
  agreedToTerms = false;

  isLoading = signal(false);
  errorMessage = signal('');
  successMessage = signal('');

  onSignup() {
    if (!this.fullName || !this.email || !this.phone || !this.password) {
      this.errorMessage.set('Please fill in all required fields');
      return;
    }

    if (!this.agreedToTerms) {
      this.errorMessage.set('You must agree to the Terms of Service');
      return;
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(this.email)) {
      this.errorMessage.set('Please enter a valid email address');
      return;
    }

    // Validate password strength (minimum 6 characters)
    if (this.password.length < 6) {
      this.errorMessage.set('Password must be at least 6 characters long');
      return;
    }

    this.isLoading.set(true);
    this.errorMessage.set('');
    this.successMessage.set('');

    // Use initUser() to get properly initialized user object
    const newUser: User = initUser();

    // Override with user input
    newUser.name = this.fullName;
    newUser.email = this.email;
    newUser.phone = this.phone;
    newUser.password = this.password;
    newUser.role = 'client'; // Default role for new signups
    newUser.statusId = 1; // Active status

    this.userService.save(newUser).subscribe({
      next: (user) => {
        if (user && user.id) {
          this.successMessage.set('Account created successfully!');

          // Automatically log the user in after signup
          this.userService.updateUserState(user);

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
          }, 1000);
        } else {
          this.errorMessage.set('Registration failed. Please try again.');
          this.isLoading.set(false);
        }
      },
      error: (error) => {
        console.error('Signup error:', error);

        let errorMsg = 'Registration failed. Please try again.';

        // Handle specific error messages from backend
        if (error?.error?.message) {
          errorMsg = error.error.message;
        } else if (error?.message) {
          errorMsg = error.message;
        }

        // Common error cases
        if (errorMsg.toLowerCase().includes('email') && errorMsg.toLowerCase().includes('exists')) {
          errorMsg = 'This email is already registered. Please login instead.';
        }

        this.errorMessage.set(errorMsg);
        this.isLoading.set(false);
      }
    });
  }
}
