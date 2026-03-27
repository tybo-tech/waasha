import { Component, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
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
type CertificationStatus = 'certified' | 'not_certified';

@Component({
  selector: 'app-signup',
  standalone: true,
  imports: [CommonModule, FormsModule, LucideAngularModule],
  template: `
    <div>

      <div class="flex items-center gap-2 mb-6">
        @for (s of steps(); track s.n) {
          <div class="flex items-center gap-2">
            <div [class]="currentStep() >= s.n
                ? 'bg-[#0e7975] text-white'
                : 'bg-[#f2e8d4] text-[#6f7b79] border border-[#e4d4b7]'"
                 class="w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-bold transition-all">
              {{ s.n }}
            </div>
            <span [class]="currentStep() >= s.n ? 'text-[#173634]' : 'text-[#6f7b79]'"
                  class="text-xs font-medium transition-all hidden sm:inline">{{ s.label }}</span>
          </div>
          @if (!$last) {
            <div class="flex-1 h-px bg-[#e9dcc4] mx-1"></div>
          }
        }
      </div>

      @if (errorMessage()) {
        <div class="bg-[#fff2f2] border border-[#ef4444]/35 text-[#b42318] px-4 py-3 rounded-xl text-sm mb-4">
          {{ errorMessage() }}
        </div>
      }
      @if (successMessage()) {
        <div class="bg-[#ecfbf3] border border-[#22c55e]/35 text-[#117a45] px-4 py-3 rounded-xl text-sm mb-4">
          {{ successMessage() }}
        </div>
      }

      @if (currentStep() === 1) {
        <div class="space-y-4">
          <p class="text-sm font-semibold text-[#2b4a47]">Choose account type</p>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button type="button"
              (click)="selectedRole = 'client'"
              [class]="selectedRole === 'client'
                ? 'border-[#0e7975] bg-[#e9f6f3] ring-1 ring-[#0e7975]/30'
                : 'border-[#e5d7bf] bg-[#fffdfa] hover:border-[#0e7975]/35'"
              class="flex flex-col items-center gap-3 rounded-2xl border p-4 transition text-center"
            >
              <div [class]="selectedRole === 'client' ? 'bg-[#d6efea] text-[#0e7975]' : 'bg-[#f3e9d7] text-[#6f7b79]'"
                   class="w-11 h-11 rounded-xl flex items-center justify-center transition">
                <lucide-icon [img]="ShoppingBag" [size]="21"></lucide-icon>
              </div>
              <div>
                <p class="font-semibold text-sm text-[#173634]">Client</p>
                <p class="text-[#6f7b79] text-xs mt-0.5">Book trusted services</p>
              </div>
            </button>

            <button type="button"
              (click)="selectedRole = 'service_provider'"
              [class]="selectedRole === 'service_provider'
                ? 'border-[#c9980a] bg-[#fff2cc] ring-1 ring-[#c9980a]/45'
                : 'border-[#e5d7bf] bg-[#fffdfa] hover:border-[#c9980a]/45'"
              class="flex flex-col items-center gap-3 rounded-2xl border p-4 transition text-center"
            >
              <div [class]="selectedRole === 'service_provider' ? 'bg-[#f4d67f] text-[#8b6606]' : 'bg-[#f3e9d7] text-[#6f7b79]'"
                   class="w-11 h-11 rounded-xl flex items-center justify-center transition">
                <lucide-icon [img]="Briefcase" [size]="21"></lucide-icon>
              </div>
              <div>
                <p class="font-semibold text-sm text-[#173634]">Provider</p>
                <p class="text-[#6f7b79] text-xs mt-0.5">Offer and manage services</p>
              </div>
            </button>
          </div>

          @if (selectedRole === 'service_provider') {
            <div class="rounded-2xl border border-[#e8d7b9] bg-[#fffaf0] p-4 space-y-4">
              <p class="text-xs font-semibold tracking-wide uppercase text-[#886f2c]">Provider setup</p>

              <div>
                <label class="block text-sm font-medium text-[#2b4a47] mb-1.5">Provider Type</label>
                <select
                  [ngModel]="providerType"
                  (ngModelChange)="setProviderType($event)"
                  class="w-full bg-[#fffdfa] border border-[#decfb6] rounded-xl px-4 py-3
                         text-[#173634] text-sm focus:outline-none focus:border-[#0e7975] focus:ring-2 focus:ring-[#0e7975]/20 transition"
                >
                  <option value="independent">Independent registration</option>
                  <option value="salon">Registered business</option>
                  <option value="training_center">Training center or academy</option>
                </select>
                <p class="text-xs text-[#6f7b79] mt-1.5">Your plan is assigned dynamically based on the selected provider type.</p>
              </div>

              @if (providerType !== 'independent') {
                <div>
                  <label class="block text-sm font-medium text-[#2b4a47] mb-1.5">
                    {{ providerType === 'training_center' ? 'Training Center Name' : 'Business Name' }}
                  </label>
                  <input
                    type="text"
                    [(ngModel)]="affiliatedBusinessName"
                    [placeholder]="providerType === 'training_center' ? 'e.g. Elite Beauty Academy' : 'e.g. Luxe Grooming Group'"
                    class="w-full bg-[#fffdfa] border border-[#decfb6] rounded-xl px-4 py-3
                           text-[#173634] text-sm placeholder-[#8f9795]
                           focus:outline-none focus:border-[#0e7975] focus:ring-2 focus:ring-[#0e7975]/20 transition"
                  />
                </div>
              }

              @if (providerType === 'independent') {
                <div>
                <label class="block text-sm font-medium text-[#2b4a47] mb-1.5">
                  Certification Status
                </label>
                <select
                  [(ngModel)]="certificationStatus"
                  class="w-full bg-[#fffdfa] border border-[#decfb6] rounded-xl px-4 py-3
                         text-[#173634] text-sm focus:outline-none focus:border-[#0e7975] focus:ring-2 focus:ring-[#0e7975]/20 transition"
                >
                  <option value="certified">Certified</option>
                  <option value="not_certified">Not certified</option>
                </select>
                <p class="text-xs text-[#6f7b79] mt-1.5">This helps us understand provider readiness and future training support needs.</p>
                </div>
              }
            </div>
          }

          <button type="button" (click)="nextStep()"
            class="w-full bg-[#0e7975] hover:bg-[#0a5f5b] text-white font-semibold py-3.5 rounded-xl
                   transition text-sm flex items-center justify-center gap-2 shadow-[0_12px_22px_rgba(14,121,117,0.22)]">
            Continue to details
            <lucide-icon [img]="ChevronRight" [size]="16"></lucide-icon>
          </button>
        </div>
      }

      @if (currentStep() === 2) {
        <div class="space-y-4">

          <div>
            <label class="block text-sm font-medium text-[#2b4a47] mb-1.5">Full Name</label>
            <div class="relative">
              <lucide-icon [img]="UserIcon" [size]="16"
                class="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#7a8886] pointer-events-none">
              </lucide-icon>
              <input type="text" [(ngModel)]="fullName" placeholder="Your full name"
                class="w-full bg-[#fffdfa] border border-[#decfb6] rounded-xl pl-10 pr-4 py-3
                       text-[#173634] text-sm placeholder-[#8f9795]
                       focus:outline-none focus:border-[#0e7975] focus:ring-2 focus:ring-[#0e7975]/20 transition"/>
            </div>
          </div>

          <div>
            <label class="block text-sm font-medium text-[#2b4a47] mb-1.5">Email Address</label>
            <div class="relative">
              <lucide-icon [img]="Mail" [size]="16"
                class="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#7a8886] pointer-events-none">
              </lucide-icon>
              <input type="email" [(ngModel)]="email" placeholder="you@example.com"
                class="w-full bg-[#fffdfa] border border-[#decfb6] rounded-xl pl-10 pr-4 py-3
                       text-[#173634] text-sm placeholder-[#8f9795]
                       focus:outline-none focus:border-[#0e7975] focus:ring-2 focus:ring-[#0e7975]/20 transition"/>
            </div>
          </div>

          <div>
            <label class="block text-sm font-medium text-[#2b4a47] mb-1.5">Phone Number</label>
            <div class="relative">
              <lucide-icon [img]="Phone" [size]="16"
                class="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#7a8886] pointer-events-none">
              </lucide-icon>
              <input type="tel" [(ngModel)]="phone" placeholder="+27 83 234 7160"
                class="w-full bg-[#fffdfa] border border-[#decfb6] rounded-xl pl-10 pr-4 py-3
                       text-[#173634] text-sm placeholder-[#8f9795]
                       focus:outline-none focus:border-[#0e7975] focus:ring-2 focus:ring-[#0e7975]/20 transition"/>
            </div>
          </div>

          <div>
            <label class="block text-sm font-medium text-[#2b4a47] mb-1.5">Password</label>
            <div class="relative">
              <lucide-icon [img]="Lock" [size]="16"
                class="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#7a8886] pointer-events-none">
              </lucide-icon>
              <input [type]="showPassword ? 'text' : 'password'" [(ngModel)]="password" placeholder="••••••••"
                class="w-full bg-[#fffdfa] border border-[#decfb6] rounded-xl pl-10 pr-11 py-3
                       text-[#173634] text-sm placeholder-[#8f9795]
                       focus:outline-none focus:border-[#0e7975] focus:ring-2 focus:ring-[#0e7975]/20 transition"/>
              <button type="button" (click)="showPassword = !showPassword"
                class="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#7a8886] hover:text-[#1f3f3c] transition">
                <lucide-icon [img]="showPassword ? EyeOff : Eye" [size]="15"></lucide-icon>
              </button>
            </div>
          </div>

          <div class="flex items-start gap-2.5">
            <input type="checkbox" [(ngModel)]="agreedToTerms" id="terms" class="mt-0.5 accent-[#0e7975]"/>
            <label for="terms" class="text-sm text-[#5f6d6c] leading-relaxed">
              I agree to the
              <a href="#" class="text-[#0e7975] hover:text-[#0a5f5b] transition">Terms of Service</a>
              and
              <a href="#" class="text-[#0e7975] hover:text-[#0a5f5b] transition">Privacy Policy</a>
            </label>
          </div>

          <div class="flex flex-col sm:flex-row gap-3 pt-1">
            <button type="button" (click)="prevStep()"
              class="sm:w-auto w-full flex items-center justify-center gap-1.5 px-5 py-3 rounded-xl border border-[#decfb6]
                     text-[#5f6d6c] hover:text-[#173634] hover:border-[#cdb792] transition text-sm bg-[#fffdfa]">
              <lucide-icon [img]="ChevronLeft" [size]="15"></lucide-icon>
              Back
            </button>
            <button
              (click)="onSignup()"
              [disabled]="!agreedToTerms || !fullName || !email || !password || !phone || isLoading()"
              [class]="selectedRole === 'service_provider'
                ? 'bg-[#c9980a] hover:bg-[#a97e08]'
                : 'bg-[#0e7975] hover:bg-[#0a5f5b]'"
              class="flex-1 disabled:opacity-40 disabled:cursor-not-allowed
                     text-white font-semibold py-3.5 rounded-xl transition text-sm shadow-[0_12px_22px_rgba(41,66,63,0.18)]"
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
  certificationStatus: CertificationStatus = 'not_certified';

  isLoading = signal(false);
  errorMessage = signal('');
  successMessage = signal('');

  currentStep = signal(1);

  /** Signup now uses a cleaner two-step flow for all roles */
  totalSteps = computed(() => 2);

  /** Step labels for the indicator */
  steps = computed(() =>
    [{ n: 1, label: 'Account setup' }, { n: 2, label: 'Your details' }]
  );

  private getTierForProviderType(providerType: ProviderType): ProviderPricingTier {
    if (providerType === 'training_center') return 'academy';
    if (providerType === 'salon') return 'team';
    return 'solo';
  }

  setProviderType(providerType: ProviderType) {
    this.providerType = providerType;
    this.providerPricingTier = this.getTierForProviderType(providerType);
    if (providerType !== 'independent') {
      this.certificationStatus = 'not_certified';
    }
  }

  nextStep() {
    this.errorMessage.set('');
    if (this.currentStep() === 1 && this.selectedRole === 'service_provider') {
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
    this.providerPricingTier = this.getTierForProviderType(this.providerType);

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

    if (
      this.selectedRole === Constants.Roles.Provider &&
      this.providerType !== 'independent' &&
      !this.affiliatedBusinessName.trim()
    ) {
      this.errorMessage.set('Please provide your business or training center name.');
      return;
    }

    this.isLoading.set(true);
    this.errorMessage.set('');
    this.successMessage.set('');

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
        certification_status: this.providerType === 'independent' ? this.certificationStatus : undefined,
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

