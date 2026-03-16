import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import {
  LucideAngularModule,
  Mail, Lock, User as UserIcon, Phone,
  Eye, EyeOff, ShoppingBag, Briefcase, CheckCircle,
} from 'lucide-angular';
import { UserService } from '../../services/user.service';
import { AuthUiService } from '../../services/auth-ui.service';
import { User, UserRole, initUser } from '../../models/User';
import { CollectionNames } from '../../models/ICollection';
import { Constants } from '../../Constants';
import { AuthNavigationService } from '../../services/auth-navigation.service';

type SignupRole = 'client' | 'service_provider';

@Component({
  selector: 'app-signup',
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

      <!-- ── Role Picker ── -->
      <div>
        <p class="text-sm font-medium text-[#9CA3AF] mb-3">I want to join as…</p>
        <div class="grid grid-cols-2 gap-3">

          <!-- Client card -->
          <button type="button"
            (click)="selectedRole = 'client'"
            [class]="selectedRole === 'client'
              ? 'border-[#3B82F6] bg-[#3B82F6]/10'
              : 'border-white/10 bg-[#0B0F14] hover:border-white/20'"
            class="relative flex flex-col items-center gap-2.5 rounded-2xl border p-4 transition text-left group"
          >
            <div [class]="selectedRole === 'client' ? 'bg-[#3B82F6]/20' : 'bg-white/5 group-hover:bg-white/8'"
                 class="w-11 h-11 rounded-xl flex items-center justify-center transition">
              <lucide-icon [img]="ShoppingBag" [size]="20"
                [class]="selectedRole === 'client' ? 'text-[#3B82F6]' : 'text-[#6B7280]'">
              </lucide-icon>
            </div>
            <div class="w-full">
              <p [class]="selectedRole === 'client' ? 'text-[#F3F4F6]' : 'text-[#9CA3AF]'"
                 class="font-semibold text-sm transition">Client</p>
              <p class="text-[#6B7280] text-xs mt-0.5 leading-snug">I'm looking for services</p>
            </div>
            @if (selectedRole === 'client') {
              <lucide-icon [img]="CheckCircle" [size]="14"
                class="absolute top-3 right-3 text-[#3B82F6]">
              </lucide-icon>
            }
          </button>

          <!-- Service Provider card -->
          <button type="button"
            (click)="selectedRole = 'service_provider'"
            [class]="selectedRole === 'service_provider'
              ? 'border-[#14F1C6] bg-[#14F1C6]/10'
              : 'border-white/10 bg-[#0B0F14] hover:border-white/20'"
            class="relative flex flex-col items-center gap-2.5 rounded-2xl border p-4 transition text-left group"
          >
            <div [class]="selectedRole === 'service_provider' ? 'bg-[#14F1C6]/15' : 'bg-white/5 group-hover:bg-white/8'"
                 class="w-11 h-11 rounded-xl flex items-center justify-center transition">
              <lucide-icon [img]="Briefcase" [size]="20"
                [class]="selectedRole === 'service_provider' ? 'text-[#14F1C6]' : 'text-[#6B7280]'">
              </lucide-icon>
            </div>
            <div class="w-full">
              <p [class]="selectedRole === 'service_provider' ? 'text-[#F3F4F6]' : 'text-[#9CA3AF]'"
                 class="font-semibold text-sm transition">Provider</p>
              <p class="text-[#6B7280] text-xs mt-0.5 leading-snug">I offer services</p>
            </div>
            @if (selectedRole === 'service_provider') {
              <lucide-icon [img]="CheckCircle" [size]="14"
                class="absolute top-3 right-3 text-[#14F1C6]">
              </lucide-icon>
            }
          </button>

        </div>
      </div>

      <!-- ── Full Name ── -->
      <div>
        <label class="block text-sm font-medium text-[#9CA3AF] mb-1.5">Full Name</label>
        <div class="relative">
          <lucide-icon [img]="UserIcon" [size]="16"
            class="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#6B7280] pointer-events-none">
          </lucide-icon>
          <input
            type="text"
            [(ngModel)]="fullName"
            placeholder="John Doe"
            class="w-full bg-[#0B0F14] border border-white/10 rounded-xl pl-10 pr-4 py-3 text-[#F3F4F6] text-sm
                   placeholder-[#6B7280] focus:outline-none focus:border-[#3B82F6] transition"
          />
        </div>
      </div>

      <!-- ── Email ── -->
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

      <!-- ── Phone ── -->
      <div>
        <label class="block text-sm font-medium text-[#9CA3AF] mb-1.5">Phone Number</label>
        <div class="relative">
          <lucide-icon [img]="Phone" [size]="16"
            class="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#6B7280] pointer-events-none">
          </lucide-icon>
          <input
            type="tel"
            [(ngModel)]="phone"
            placeholder="+27 83 234 7160"
            class="w-full bg-[#0B0F14] border border-white/10 rounded-xl pl-10 pr-4 py-3 text-[#F3F4F6] text-sm
                   placeholder-[#6B7280] focus:outline-none focus:border-[#3B82F6] transition"
          />
        </div>
      </div>

      <!-- ── Password ── -->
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

      <!-- ── Terms ── -->
      <div class="flex items-start gap-2.5">
        <input
          type="checkbox"
          [(ngModel)]="agreedToTerms"
          id="terms"
          class="mt-0.5 accent-[#3B82F6]"
        />
        <label for="terms" class="text-sm text-[#6B7280] leading-relaxed">
          I agree to the
          <a href="#" class="text-[#3B82F6] hover:text-[#60A5FA] transition">Terms of Service</a>
          and
          <a href="#" class="text-[#3B82F6] hover:text-[#60A5FA] transition">Privacy Policy</a>
        </label>
      </div>

      <!-- ── Submit ── -->
      <button
        (click)="onSignup()"
        [disabled]="!agreedToTerms || !fullName || !email || !password || !phone || isLoading()"
        [class]="selectedRole === 'service_provider'
          ? 'bg-gradient-to-r from-[#3B82F6] to-[#14F1C6] hover:opacity-90'
          : 'bg-[#3B82F6] hover:bg-[#2563EB]'"
        class="w-full disabled:opacity-40 disabled:cursor-not-allowed
               text-white font-semibold py-3 rounded-xl transition text-sm"
      >
        @if (isLoading()) {
          Creating Account…
        } @else if (selectedRole === 'service_provider') {
          Join as a Service Provider
        } @else {
          Create Account
        }
      </button>

    </div>
  `
})
export class SignupComponent {
  readonly Mail = Mail;
  readonly Lock = Lock;
  readonly UserIcon = UserIcon;
  readonly Phone = Phone;
  readonly Eye = Eye;
  readonly EyeOff = EyeOff;
  readonly ShoppingBag = ShoppingBag;
  readonly Briefcase = Briefcase;
  readonly CheckCircle = CheckCircle;

  userService = inject(UserService);
  authUi = inject(AuthUiService);
  authNav = inject(AuthNavigationService);
  private router = inject(Router);

  fullName = '';
  email = '';
  phone = '';
  password = '';
  agreedToTerms = false;
  showPassword = false;
  selectedRole: SignupRole = 'client';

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

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(this.email)) {
      this.errorMessage.set('Please enter a valid email address');
      return;
    }

    if (this.password.length < 6) {
      this.errorMessage.set('Password must be at least 6 characters long');
      return;
    }

    this.isLoading.set(true);
    this.errorMessage.set('');
    this.successMessage.set('');

    const newUser: User = initUser();
    newUser.name = this.fullName;
    newUser.email = this.email;
    newUser.phone = this.phone;
    newUser.password = this.password;
    newUser.role = this.selectedRole as UserRole;
    // Providers start as pending until admin approves them
    newUser.statusId = this.selectedRole === Constants.Roles.Provider
      ? Constants.UserStatus.Pending
      : Constants.UserStatus.Active;

    this.userService.save(newUser).subscribe({
      next: (user) => {
        if (user && user.id) {
          if (this.selectedRole === Constants.Roles.Provider) {
            // Provider accounts start pending — do not log in or navigate
            this.successMessage.set(
              'Application submitted! Our team will review your account and notify you once approved.'
            );
            this.isLoading.set(false);
          } else {
            this.successMessage.set('Account created successfully!');
            this.userService.updateUserState(user);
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
          }
        } else {
          this.errorMessage.set('Registration failed. Please try again.');
          this.isLoading.set(false);
        }
      },
      error: (error) => {
        let errorMsg = 'Registration failed. Please try again.';

        if (error?.error?.message) {
          errorMsg = error.error.message;
        } else if (error?.message) {
          errorMsg = error.message;
        }

        if (errorMsg.toLowerCase().includes('email') && errorMsg.toLowerCase().includes('exists')) {
          errorMsg = 'This email is already registered. Please login instead.';
        }

        this.errorMessage.set(errorMsg);
        this.isLoading.set(false);
      }
    });
  }
}

