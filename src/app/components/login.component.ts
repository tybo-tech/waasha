import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { LucideAngularModule, Mail, Lock, Eye, EyeOff } from 'lucide-angular';
import { UserService } from '../../services/user.service';
import { AuthUiService } from '../../services/auth-ui.service';
import { AuthNavigationService } from '../../services/auth-navigation.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, LucideAngularModule],
  template: `
    <div class="space-y-5">

      <!-- Error -->
      @if (errorMessage()) {
        <div class="bg-[#200D0D] border border-red-500/30 text-red-400 px-4 py-3 rounded-xl text-sm">
          {{ errorMessage() }}
        </div>
      }

      <!-- Success -->
      @if (successMessage()) {
        <div class="bg-[#0D2318] border border-emerald-500/30 text-emerald-400 px-4 py-3 rounded-xl text-sm">
          {{ successMessage() }}
        </div>
      }

      <!-- Email -->
      <div>
        <label class="block text-sm font-medium text-[#9CA3AF] mb-1.5">Email Address</label>
        <div class="relative">
          <lucide-icon [img]="Mail" [size]="16"
            class="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#6B7280] pointer-events-none">
          </lucide-icon>
          <input
            type="email"
            [(ngModel)]="email"
            placeholder="you@example.com"
            class="w-full bg-[#0B0F14] border border-white/10 rounded-xl pl-10 pr-4 py-3 text-[#F3F4F6] text-sm
                   placeholder-[#6B7280] focus:outline-none focus:border-[#3B82F6] transition"
          />
        </div>
      </div>

      <!-- Password -->
      <div>
        <label class="block text-sm font-medium text-[#9CA3AF] mb-1.5">Password</label>
        <div class="relative">
          <lucide-icon [img]="Lock" [size]="16"
            class="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#6B7280] pointer-events-none">
          </lucide-icon>
          <input
            [type]="showPassword ? 'text' : 'password'"
            [(ngModel)]="password"
            placeholder="••••••••"
            class="w-full bg-[#0B0F14] border border-white/10 rounded-xl pl-10 pr-11 py-3 text-[#F3F4F6] text-sm
                   placeholder-[#6B7280] focus:outline-none focus:border-[#3B82F6] transition"
          />
          <button type="button" (click)="showPassword = !showPassword"
            class="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#6B7280] hover:text-[#9CA3AF] transition">
            <lucide-icon [img]="showPassword ? EyeOff : Eye" [size]="15"></lucide-icon>
          </button>
        </div>
      </div>

      <!-- Forgot -->
      <div class="text-right -mt-2">
        <a href="#" class="text-sm text-[#3B82F6] hover:text-[#60A5FA] transition">Forgot password?</a>
      </div>

      <!-- Submit -->
      <button
        (click)="onLogin()"
        [disabled]="isLoading() || !email || !password"
        class="w-full bg-[#3B82F6] hover:bg-[#2563EB] disabled:opacity-40 disabled:cursor-not-allowed
               text-white font-semibold py-3 rounded-xl transition text-sm"
      >
        @if (isLoading()) { Signing in… } @else { Sign In }
      </button>

    </div>
  `
})
export class LoginComponent {
  readonly Mail = Mail;
  readonly Lock = Lock;
  readonly Eye = Eye;
  readonly EyeOff = EyeOff;

  userService = inject(UserService);
  authUi = inject(AuthUiService);
  authNav = inject(AuthNavigationService);
  private router = inject(Router);

  email = '';
  password = '';
  showPassword = false;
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
            this.userService.updateUserState(user);
            this.successMessage.set('Login successful!');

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
          this.errorMessage.set(
            error?.error?.message || 'Login failed. Please check your credentials.'
          );
          this.isLoading.set(false);
        }
      });
  }
}

