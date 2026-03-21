import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { LucideAngularModule, Save, AlertCircle, CheckCircle2, CreditCard, DollarSign } from 'lucide-angular';
import { CompanySettingsService } from '../../../services/company-settings.service';

@Component({
  selector: 'app-payment-settings',
  standalone: true,
  imports: [CommonModule, FormsModule, LucideAngularModule],
  template: `
<div class="h-full overflow-auto">
  <div class="max-w-4xl mx-auto p-6 sm:p-8">

    <!-- Header -->
    <div class="mb-8">
      <h1 class="text-2xl font-bold text-white mb-2 flex items-center gap-2">
        <lucide-icon [img]="CreditCard" [size]="28"></lucide-icon>
        Payment Settings
      </h1>
      <p class="text-white/50 text-sm">Configure payment methods and PayFast integration</p>
    </div>

    <form (ngSubmit)="save()" class="space-y-8">

      <!-- PayFast Integration -->
      <section class="bg-[#0B0F14] border border-white/8 rounded-2xl p-6">
        <div class="flex items-center gap-2 mb-6">
          <lucide-icon [img]="DollarSign" [size]="20" class="text-[#23a455]"></lucide-icon>
          <h2 class="text-lg font-semibold text-white">PayFast Integration</h2>
        </div>

        <!-- Enable PayFast -->
        <div class="mb-6">
          <label class="flex items-center gap-3 cursor-pointer group">
            <input type="checkbox" [(ngModel)]="form.enablePayfast" name="enablePayfast"
                   class="w-5 h-5 rounded border-white/20 bg-[#0B0F14] text-[#7C5CFF] focus:ring-2 focus:ring-[#7C5CFF]/40" />
            <span class="text-white/90 font-medium group-hover:text-white transition">Enable PayFast</span>
          </label>
        </div>

        @if (form.enablePayfast) {
          <!-- Test Mode Toggle -->
          <div class="mb-6 p-4 rounded-xl border" [class]="form.payfastTestMode ? 'bg-amber-500/5 border-amber-500/20' : 'bg-emerald-500/5 border-emerald-500/20'">
            <label class="flex items-center gap-3 cursor-pointer group">
              <input type="checkbox" [(ngModel)]="form.payfastTestMode" name="payfastTestMode"
                     class="w-5 h-5 rounded border-white/20 bg-[#0B0F14] text-amber-500 focus:ring-2 focus:ring-amber-500/40" />
              <div class="flex-1">
                <span class="text-white/90 font-medium block group-hover:text-white transition">Test Mode (Sandbox)</span>
                <span class="text-white/40 text-xs block mt-1">Enable this to use PayFast sandbox for testing. Disable for live payments.</span>
              </div>
            </label>
          </div>

          <!-- Live Credentials -->
          <div class="space-y-4 mb-6">
            <h3 class="text-sm font-semibold text-white/70 flex items-center gap-2">
              <span class="w-2 h-2 rounded-full" [class]="form.payfastTestMode ? 'bg-white/20' : 'bg-emerald-400'"></span>
              Live Credentials
            </h3>

            <div>
              <label class="text-white/40 text-xs font-medium block mb-2">Live Merchant ID</label>
              <input type="text" [(ngModel)]="form.payfastLiveMerchantId" name="payfastLiveMerchantId"
                     [disabled]="form.payfastTestMode"
                     placeholder="10000100"
                     class="w-full bg-[#070A0D] border border-white/8 rounded-xl px-4 py-2.5 text-white/70 text-sm outline-none focus:border-[#7C5CFF]/40 transition disabled:opacity-40" />
            </div>

            <div>
              <label class="text-white/40 text-xs font-medium block mb-2">Live Merchant Key</label>
              <input type="password" [(ngModel)]="form.payfastLiveMerchantKey" name="payfastLiveMerchantKey"
                     [disabled]="form.payfastTestMode"
                     placeholder="46f0cd694581a"
                     class="w-full bg-[#070A0D] border border-white/8 rounded-xl px-4 py-2.5 text-white/70 text-sm outline-none focus:border-[#7C5CFF]/40 transition disabled:opacity-40" />
            </div>
          </div>

          <!-- Sandbox Credentials -->
          <div class="space-y-4">
            <h3 class="text-sm font-semibold text-white/70 flex items-center gap-2">
              <span class="w-2 h-2 rounded-full" [class]="form.payfastTestMode ? 'bg-amber-400' : 'bg-white/20'"></span>
              Sandbox Credentials (for testing)
            </h3>

            <div>
              <label class="text-white/40 text-xs font-medium block mb-2">Sandbox Merchant ID</label>
              <input type="text" [(ngModel)]="form.payfastSandboxMerchantId" name="payfastSandboxMerchantId"
                     [disabled]="!form.payfastTestMode"
                     placeholder="10000100"
                     class="w-full bg-[#070A0D] border border-white/8 rounded-xl px-4 py-2.5 text-white/70 text-sm outline-none focus:border-[#7C5CFF]/40 transition disabled:opacity-40" />
            </div>

            <div>
              <label class="text-white/40 text-xs font-medium block mb-2">Sandbox Merchant Key</label>
              <input type="password" [(ngModel)]="form.payfastSandboxMerchantKey" name="payfastSandboxMerchantKey"
                     [disabled]="!form.payfastTestMode"
                     placeholder="46f0cd694581a"
                     class="w-full bg-[#070A0D] border border-white/8 rounded-xl px-4 py-2.5 text-white/70 text-sm outline-none focus:border-[#7C5CFF]/40 transition disabled:opacity-40" />
            </div>
          </div>
        }
      </section>

      <!-- Other Payment Methods -->
      <section class="bg-[#0B0F14] border border-white/8 rounded-2xl p-6">
        <h2 class="text-lg font-semibold text-white mb-6">Other Payment Methods</h2>

        <!-- Cash on Delivery -->
        <div class="mb-4">
          <label class="flex items-center gap-3 cursor-pointer group">
            <input type="checkbox" [(ngModel)]="form.enableCashOnDelivery" name="enableCashOnDelivery"
                   class="w-5 h-5 rounded border-white/20 bg-[#0B0F14] text-[#7C5CFF] focus:ring-2 focus:ring-[#7C5CFF]/40" />
            <span class="text-white/90 font-medium group-hover:text-white transition">Enable Cash on Delivery</span>
          </label>
        </div>

        @if (form.enableCashOnDelivery) {
          <div class="ml-8 mb-6">
            <label class="text-white/40 text-xs font-medium block mb-2">Maximum COD Amount (0 = no limit)</label>
            <input type="number" [(ngModel)]="form.codMaxAmount" name="codMaxAmount" min="0"
                   placeholder="0"
                   class="w-full max-w-xs bg-[#070A0D] border border-white/8 rounded-xl px-4 py-2.5 text-white/70 text-sm outline-none focus:border-[#7C5CFF]/40 transition" />
          </div>
        }

        <!-- Card on Delivery -->
        <div class="mb-4">
          <label class="flex items-center gap-3 cursor-pointer group">
            <input type="checkbox" [(ngModel)]="form.enableCardOnDelivery" name="enableCardOnDelivery"
                   class="w-5 h-5 rounded border-white/20 bg-[#0B0F14] text-[#7C5CFF] focus:ring-2 focus:ring-[#7C5CFF]/40" />
            <span class="text-white/90 font-medium group-hover:text-white transition">Enable Card on Delivery</span>
          </label>
        </div>

        @if (form.enableCardOnDelivery) {
          <div class="ml-8">
            <label class="text-white/40 text-xs font-medium block mb-2">Maximum Card Amount (0 = no limit)</label>
            <input type="number" [(ngModel)]="form.cardOnDeliveryMaxAmount" name="cardOnDeliveryMaxAmount" min="0"
                   placeholder="0"
                   class="w-full max-w-xs bg-[#070A0D] border border-white/8 rounded-xl px-4 py-2.5 text-white/70 text-sm outline-none focus:border-[#7C5CFF]/40 transition" />
          </div>
        }
      </section>

      <!-- Error / Success Messages -->
      @if (error()) {
        <div class="flex items-start gap-3 p-4 rounded-xl bg-red-500/10 border border-red-500/20">
          <lucide-icon [img]="AlertCircle" [size]="18" class="text-red-400 flex-shrink-0 mt-0.5"></lucide-icon>
          <p class="text-red-400 text-sm">{{ error() }}</p>
        </div>
      }

      @if (success()) {
        <div class="flex items-start gap-3 p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
          <lucide-icon [img]="CheckCircle2" [size]="18" class="text-emerald-400 flex-shrink-0 mt-0.5"></lucide-icon>
          <p class="text-emerald-400 text-sm">Payment settings saved successfully!</p>
        </div>
      }

      <!-- Save Button -->
      <button type="submit" [disabled]="saving()"
              class="flex items-center justify-center gap-2 px-6 py-3 rounded-xl text-white text-sm font-semibold transition disabled:opacity-50"
              style="background: linear-gradient(135deg,#7C5CFF,#3B82F6)">
        <lucide-icon [img]="Save" [size]="16"></lucide-icon>
        {{ saving() ? 'Saving...' : 'Save Settings' }}
      </button>

    </form>
  </div>
</div>
  `,
})
export class PaymentSettingsComponent implements OnInit {
  private settingsService = inject(CompanySettingsService);

  readonly Save = Save;
  readonly AlertCircle = AlertCircle;
  readonly CheckCircle2 = CheckCircle2;
  readonly CreditCard = CreditCard;
  readonly DollarSign = DollarSign;

  saving = signal(false);
  error = signal('');
  success = signal(false);

  form = {
    enablePayfast: true,
    payfastTestMode: true,
    payfastLiveMerchantId: '',
    payfastLiveMerchantKey: '',
    payfastSandboxMerchantId: '',
    payfastSandboxMerchantKey: '',
    enableCashOnDelivery: false,
    codMaxAmount: 0,
    enableCardOnDelivery: false,
    cardOnDeliveryMaxAmount: 0,
  };

  ngOnInit() {
    this.settingsService.load();
    // Wait for settings to load before populating form
    setTimeout(() => {
      const s = this.settingsService.settings();
      this.form = {
        enablePayfast: s.enablePayfast,
        payfastTestMode: s.payfastTestMode,
        payfastLiveMerchantId: s.payfastLiveMerchantId,
        payfastLiveMerchantKey: s.payfastLiveMerchantKey,
        payfastSandboxMerchantId: s.payfastSandboxMerchantId,
        payfastSandboxMerchantKey: s.payfastSandboxMerchantKey,
        enableCashOnDelivery: s.enableCashOnDelivery,
        codMaxAmount: s.codMaxAmount,
        enableCardOnDelivery: s.enableCardOnDelivery,
        cardOnDeliveryMaxAmount: s.cardOnDeliveryMaxAmount,
      };
    }, 100);
  }

  save() {
    this.saving.set(true);
    this.error.set('');
    this.success.set(false);

    const updated = {
      ...this.settingsService.settings(),
      ...this.form,
    };

    this.settingsService.save(updated).subscribe({
      next: () => {
        this.saving.set(false);
        this.success.set(true);
        setTimeout(() => this.success.set(false), 3000);
      },
      error: () => {
        this.saving.set(false);
        this.error.set('Failed to save settings. Please try again.');
      },
    });
  }
}
