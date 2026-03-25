import { Component, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import {
  LucideAngularModule,
  Mail, Lock, User as UserIcon, Phone,
  Eye, EyeOff, ShoppingBag, Briefcase, ChevronRight, ChevronLeft,
} from 'lucide-angular';
import { UserService } from '../../services/user.service';
import { AuthUiService } from '../../services/auth-ui.service';
import { User, UserRole, initUser } from '../../models/User';
import { Constants } from '../../Constants';
import { AuthNavigationService } from '../../services/auth-navigation.service';

type SignupRole = 'client' | 'service_provider';
type ProviderType = 'independent' | 'salon' | 'training_center';
type ProviderPricingTier = 'solo' | 'team' | 'academy';

@Component({
  selector: 'app-signup',
  standalone: true,
  imports: [CommonModule, FormsModule, LucideAngularModule, RouterLink],
  template: `
    <div>

      <!-- ── Step indicator ── -->
      <div class="flex items-center gap-2 mb-6">
        @for (s of steps(); track s.n) {
          <div class="flex items-center gap-2">
            <div [class]="currentStep() >= s.n
                ? 'bg-[#0e7975] text-white'
                : 'bg-waasha-bg text-waasha-muted border border-white/10'"
                 class="w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-bold transition-all">
              {{ s.n }}
            </div>
            <span [class]="currentStep() >= s.n ? 'text-waasha-text' : 'text-waasha-muted'"
                  class="text-xs font-medium transition-all hidden sm:inline">{{ s.label }}</span>
          </div>
          @if (!$last) {
            <div class="flex-1 h-px bg-white/10 mx-1"></div>
          }
        }
      </div>

      <!-- ── Error / Success ── -->
      @if (errorMessage()) {
        <div class="bg-red-900/20 border border-red-500/30 text-red-400 px-4 py-3 rounded-xl text-sm mb-4">
          {{ errorMessage() }}
        </div>
      }
      @if (successMessage()) {
        <div class="bg-emerald-900/20 border border-emerald-500/30 text-emerald-400 px-4 py-3 rounded-xl text-sm mb-4">
          {{ successMessage() }}
        </div>
      }

      <!-- ══════════════════════════════════
           STEP 1 — Choose your role
      ══════════════════════════════════ -->
      @if (currentStep() === 1) {
        <div class="space-y-4">
          <p class="text-sm font-medium text-waasha-muted">I want to join as…</p>

          <div class="grid grid-cols-2 gap-3">
            <!-- Client -->
            <button type="button"
              (click)="selectedRole = 'client'"
              [class]="selectedRole === 'client'
                ? 'border-[#0e7975] bg-[#0e7975]/8 ring-1 ring-[#0e7975]/40'
                : 'border-waasha-border hover:border-white/25'"
              class="flex flex-col items-center gap-3 rounded-2xl border p-5 transition text-center"
            >
              <div [class]="selectedRole === 'client' ? 'bg-[#0e7975]/15 text-[#0e7975]' : 'bg-waasha-bg text-waasha-muted'"
                   class="w-12 h-12 rounded-xl flex items-center justify-center transition">
                <lucide-icon [img]="ShoppingBag" [size]="22"></lucide-icon>
              </div>
              <div>
                <p [class]="selectedRole === 'client' ? 'text-waasha-text' : 'text-waasha-muted'"
                   class="font-semibold text-sm">Client</p>
                <p class="text-waasha-dim text-xs mt-0.5">Book services</p>
              </div>
            </button>

            <!-- Provider -->
            <button type="button"
              (click)="selectedRole = 'service_provider'"
              [class]="selectedRole === 'service_provider'
                ? 'border-[#D4AF37] bg-[#D4AF37]/8 ring-1 ring-[#D4AF37]/40'
                : 'border-waasha-border hover:border-white/25'"
              class="flex flex-col items-center gap-3 rounded-2xl border p-5 transition text-center"
            >
              <div [class]="selectedRole === 'service_provider' ? 'bg-[#D4AF37]/15 text-[#D4AF37]' : 'bg-waasha-bg text-waasha-muted'"
                   class="w-12 h-12 rounded-xl flex items-center justify-center transition">
                <lucide-icon [img]="Briefcase" [size]="22"></lucide-icon>
              </div>
              <div>
                <p [class]="selectedRole === 'service_provider' ? 'text-waasha-text' : 'text-waasha-muted'"
                   class="font-semibold text-sm">Provider</p>
                <p class="text-waasha-dim text-xs mt-0.5">Offer services</p>
              </div>
            </button>
          </div>

          <button type="button" (click)="nextStep()"
            class="w-full bg-[#0e7975] hover:bg-[#0a5f5b] text-white font-semibold py-3 rounded-xl
                   transition text-sm flex items-center justify-center gap-2">
            Continue
            <lucide-icon [img]="ChevronRight" [size]="16"></lucide-icon>
          </button>
        </div>
      }

      <!-- ══════════════════════════════════
           STEP 2 (Provider) — Setup details
      ══════════════════════════════════ -->
      @if (currentStep() === 2 && selectedRole === 'service_provider') {
        <div class="space-y-4">

          <!-- Provider Type -->
          <div>
            <label class="block text-sm font-medium text-waasha-muted mb-1.5">Provider Type</label>
            <select
              [(ngModel)]="providerType"
              class="w-full bg-waasha-bg border border-waasha-border rounded-xl px-4 py-3
                     text-waasha-text text-sm focus:outline-none focus:border-[#0e7975] transition"
            >
              <option value="independent">Independent – Solo professional</option>
              <option value="salon">Salon / Business – Manage a team</option>
              <option value="training_center">Training Center – Partner academy</option>
            </select>
            @if (providerType === 'training_center') {
              <p class="text-xs text-emerald-400 mt-1.5">Training center applications are fast-tracked for instant approval.</p>
            } @else {
              <p class="text-xs text-waasha-dim mt-1.5">Independent and salon profiles go through manual review.</p>
            }
          </div>

          <!-- Business / Center Name (if not independent) -->
          @if (providerType !== 'independent') {
            <div>
              <label class="block text-sm font-medium text-waasha-muted mb-1.5">
                {{ providerType === 'training_center' ? 'Training Center Name' : 'Business Name' }}
              </label>
              <input
                type="text"
                [(ngModel)]="affiliatedBusinessName"
                [placeholder]="providerType === 'training_center' ? 'e.g. Elite Beauty Academy' : 'e.g. Luxe Hair Studio'"
                class="w-full bg-waasha-bg border border-waasha-border rounded-xl px-4 py-3
                       text-waasha-text text-sm placeholder-waasha-dim
                       focus:outline-none focus:border-[#0e7975] transition"
              />
            </div>
          }

          <!-- Pricing Tier -->
          <div>
            <label class="block text-sm font-medium text-waasha-muted mb-1.5">
              Pricing Tier
              <a routerLink="/pricing" target="_blank"
                 class="text-[#0e7975] hover:text-[#0a5f5b] font-normal ml-2 text-xs">
                Compare plans →
              </a>
            </label>
            <select
              [(ngModel)]="providerPricingTier"
              class="w-full bg-waasha-bg border border-waasha-border rounded-xl px-4 py-3
                     text-waasha-text text-sm focus:outline-none focus:border-[#0e7975] transition"
            >
              <option value="solo">Solo – 12% per completed booking</option>
              <option value="team">Team – 10% per completed booking</option>
              <option value="academy">Academy – 8% per completed booking</option>
            </select>
            <p class="text-xs text-waasha-dim mt-1.5">Pay-per-transaction only. No monthly subscription.</p>
          </div>

          <!-- Verification ref (optional) -->
          <div>
            <label class="block text-sm font-medium text-waasha-muted mb-1.5">
              Verification Reference <span class="font-normal opacity-60">(optional)</span>
            </label>
            <input
              type="text"
              [(ngModel)]="verificationReference"
              placeholder="Certificate ID, partner code, or registration no."
              class="w-full bg-waasha-bg border border-waasha-border rounded-xl px-4 py-3
                     text-waasha-text text-sm placeholder-waasha-dim
                     focus:outline-none focus:border-[#0e7975] transition"
            />
          </div>

          <div class="flex gap-3 pt-1">
            <button type="button" (click)="prevStep()"
              class="flex items-center gap-1.5 px-5 py-3 rounded-xl border border-waasha-border
                     text-waasha-muted hover:text-waasha-text hover:border-white/25 transition text-sm">
              <lucide-icon [img]="ChevronLeft" [size]="15"></lucide-icon>
              Back
            </button>
            <button type="button" (click)="nextStep()"
              class="flex-1 bg-[#0e7975] hover:bg-[#0a5f5b] text-white font-semibold py-3 rounded-xl
                     transition text-sm flex items-center justify-center gap-2">
              Continue
              <lucide-icon [img]="ChevronRight" [size]="16"></lucide-icon>
            </button>
          </div>
        </div>
      }

      <!-- ══════════════════════════════════
           STEP 2 (Client) / STEP 3 (Provider) — Account info
      ══════════════════════════════════ -->
      @if (currentStep() === accountInfoStep()) {
        <div class="space-y-4">

          <!-- Full Name -->
          <div>
            <label class="block text-sm font-medium text-waasha-muted mb-1.5">Full Name</label>
            <div class="relative">
              <lucide-icon [img]="UserIcon" [size]="16"
                class="absolute left-3.5 top-1/2 -translate-y-1/2 text-waasha-dim pointer-events-none">
              </lucide-icon>
              <input type="text" [(ngModel)]="fullName" placeholder="Your full name"
                class="w-full bg-waasha-bg border border-waasha-border rounded-xl pl-10 pr-4 py-3
                       text-waasha-text text-sm placeholder-waasha-dim
                       focus:outline-none focus:border-[#0e7975] transition"/>
            </div>
          </div>

          <!-- Email -->
          <div>
            <label class="block text-sm font-medium text-waasha-muted mb-1.5">Email Address</label>
            <div class="relative">
              <lucide-icon [img]="Mail" [size]="16"
                class="absolute left-3.5 top-1/2 -translate-y-1/2 text-waasha-dim pointer-events-none">
              </lucide-icon>
              <input type="email" [(ngModel)]="email" placeholder="you@example.com"
                class="w-full bg-waasha-bg border border-waasha-border rounded-xl pl-10 pr-4 py-3
                       text-waasha-text text-sm placeholder-waasha-dim
                       focus:outline-none focus:border-[#0e7975] transition"/>
            </div>
          </div>

          <!-- Phone -->
          <div>
            <label class="block text-sm font-medium text-waasha-muted mb-1.5">Phone Number</label>
            <div class="relative">
              <lucide-icon [img]="Phone" [size]="16"
                class="absolute left-3.5 top-1/2 -translate-y-1/2 text-waasha-dim pointer-events-none">
              </lucide-icon>
              <input type="tel" [(ngModel)]="phone" placeholder="+27 83 234 7160"
                class="w-full bg-waasha-bg border border-waasha-border rounded-xl pl-10 pr-4 py-3
                       text-waasha-text text-sm placeholder-waasha-dim
                       focus:outline-none focus:border-[#0e7975] transition"/>
            </div>
          </div>

          <!-- Password -->
          <div>
            <label class="block text-sm font-medium text-waasha-muted mb-1.5">Password</label>
            <div class="relative">
              <lucide-icon [img]="Lock" [size]="16"
                class="absolute left-3.5 top-1/2 -translate-y-1/2 text-waasha-dim pointer-events-none">
              </lucide-icon>
              <input [type]="showPassword ? 'text' : 'password'" [(ngModel)]="password" placeholder="••••••••"
                class="w-full bg-waasha-bg border border-waasha-border rounded-xl pl-10 pr-11 py-3
                       text-waasha-text text-sm placeholder-waasha-dim
                       focus:outline-none focus:border-[#0e7975] transition"/>
              <button type="button" (click)="showPassword = !showPassword"
                class="absolute right-3.5 top-1/2 -translate-y-1/2 text-waasha-dim hover:text-waasha-muted transition">
                <lucide-icon [img]="showPassword ? EyeOff : Eye" [size]="15"></lucide-icon>
              </button>
            </div>
          </div>

          <!-- Terms -->
          <div class="flex items-start gap-2.5">
            <input type="checkbox" [(ngModel)]="agreedToTerms" id="terms" class="mt-0.5 accent-[#0e7975]"/>
            <label for="terms" class="text-sm text-waasha-muted leading-relaxed">
              I agree to the
              <a href="#" class="text-[#0e7975] hover:text-[#0a5f5b] transition">Terms of Service</a>
              and
              <a href="#" class="text-[#0e7975] hover:text-[#0a5f5b] transition">Privacy Policy</a>
            </label>
          </div>

          <div class="flex gap-3 pt-1">
            <button type="button" (click)="prevStep()"
              class="flex items-center gap-1.5 px-5 py-3 rounded-xl border border-waasha-border
                     text-waasha-muted hover:text-waasha-text hover:border-white/25 transition text-sm">
              <lucide-icon [img]="ChevronLeft" [size]="15"></lucide-icon>
              Back
            </button>
            <button
              (click)="onSignup()"
              [disabled]="!agreedToTerms || !fullName || !email || !password || !phone || isLoading()"
              [class]="selectedRole === 'service_provider'
                ? 'bg-[#D4AF37] hover:bg-[#b58508]'
                : 'bg-[#0e7975] hover:bg-[#0a5f5b]'"
              class="flex-1 disabled:opacity-40 disabled:cursor-not-allowed
                     text-white font-semibold py-3 rounded-xl transition text-sm"
            >
              @if (isLoading()) { Creating Account… }
              @else if (selectedRole === 'service_provider') { Join as Provider }
              @else { Create Account }
            </button>
          </div>
        </div>
      }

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
  readonly ChevronRight = ChevronRight;
  readonly ChevronLeft = ChevronLeft;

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

  providerType: ProviderType = 'independent';
  providerPricingTier: ProviderPricingTier = 'solo';
  affiliatedBusinessName = '';
  verificationReference = '';

  isLoading = signal(false);
  errorMessage = signal('');
  successMessage = signal('');

  currentStep = signal(1);

  /** Total steps per role */
  totalSteps = computed(() => this.selectedRole === 'service_provider' ? 3 : 2);

  /** Step at which account info is shown */
  accountInfoStep = computed(() => this.selectedRole === 'service_provider' ? 3 : 2);

  /** Step labels for the indicator */
  steps = computed(() =>
    this.selectedRole === 'service_provider'
      ? [{ n: 1, label: 'Account type' }, { n: 2, label: 'Provider setup' }, { n: 3, label: 'Your details' }]
      : [{ n: 1, label: 'Account type' }, { n: 2, label: 'Your details' }]
  );

  nextStep() {
    this.errorMessage.set('');
    if (this.currentStep() === 2 && this.selectedRole === 'service_provider') {
      if (this.providerType !== 'independent' && !this.affiliatedBusinessName.trim()) {
        this.errorMessage.set('Please enter your business or training center name.');
        return;
      }
    }
    if (this.currentStep() < this.totalSteps()) {
      this.currentStep.set(this.currentStep() + 1);
    }
  }

  prevStep() {
    this.errorMessage.set('');
    if (this.currentStep() > 1) {
      this.currentStep.set(this.currentStep() - 1);
    }
  }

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

    if (
      this.selectedRole === Constants.Roles.Provider &&
      this.providerType !== 'independent' &&
      !this.affiliatedBusinessName.trim()
    ) {
      this.errorMessage.set('Please provide your business or training center name.');
      return;
    }

    const providerFastTrack =
      this.selectedRole === Constants.Roles.Provider &&
      this.providerType === 'training_center';

    const newUser: User = initUser();
    newUser.name = this.fullName;
    newUser.email = this.email;
    newUser.phone = this.phone;
    newUser.password = this.password;
    newUser.role = this.selectedRole as UserRole;
    newUser.statusId = this.selectedRole === Constants.Roles.Provider
      ? (providerFastTrack ? Constants.UserStatus.Active : Constants.UserStatus.Pending)
      : Constants.UserStatus.Active;

    if (this.selectedRole === Constants.Roles.Provider) {
      newUser.metadata = {
        ...newUser.metadata,
        provider_type: this.providerType,
        provider_pricing_tier: this.providerPricingTier,
        verification_path: providerFastTrack ? 'partner_fast_track' : 'manual_review',
        affiliated_business_name: this.affiliatedBusinessName.trim(),
        verification_reference: this.verificationReference.trim(),
      };
      if (this.providerType !== 'independent') {
        newUser.metadata.business_name = this.affiliatedBusinessName.trim();
      }
      newUser.is_verified = providerFastTrack ? 1 : 0;
      newUser.verified_at = providerFastTrack ? new Date().toISOString() : '';
    }

    this.userService.save(newUser).subscribe({
      next: (user) => {
        if (user && user.id) {
          if (this.selectedRole === Constants.Roles.Provider && !providerFastTrack) {
            this.successMessage.set(
              'Application submitted! Our team will review your account and notify you once approved.'
            );
            this.isLoading.set(false);
          } else {
            this.successMessage.set(
              providerFastTrack
                ? 'Training center approved successfully! Redirecting to your dashboard...'
                : 'Account created successfully!'
            );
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

