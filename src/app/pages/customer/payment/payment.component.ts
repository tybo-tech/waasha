import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { LucideAngularModule, ArrowLeft, Clock, Calendar, CheckCircle, XCircle } from 'lucide-angular';
import { CollectionDataService } from '../../../../services/collection.data.service';
import { CollectionNames, ICollectionData } from '../../../../models/ICollection';
import { BookingData } from '../../../../models/booking.model';
import { UserService } from '../../../../services/user.service';
import { CompanySettingsService } from '../../../services/company-settings.service';

@Component({
  selector: 'app-payment',
  standalone: true,
  imports: [CommonModule, RouterLink, LucideAngularModule],
  template: `
<div class="min-h-screen bg-[#070A0D] text-white">
  <div class="max-w-2xl mx-auto p-6 sm:p-8">

    <!-- Header -->
    <div class="mb-8">
      <a routerLink="/customer/bookings"
         class="inline-flex items-center gap-2 text-white/50 hover:text-white/80 transition text-sm mb-4">
        <lucide-icon [img]="ArrowLeft" [size]="16"></lucide-icon>
        Back to Bookings
      </a>
      <h1 class="text-2xl sm:text-3xl font-bold">Complete Your Payment</h1>
      <p class="text-white/50 text-sm mt-2">Secure your booking by completing payment</p>
    </div>

    @if (loading()) {
      <div class="flex items-center justify-center py-20">
        <div class="animate-spin rounded-full h-8 w-8 border-2 border-white/20 border-t-[#7C5CFF]"></div>
      </div>
    }

    @if (error()) {
      <div class="flex items-start gap-3 p-4 rounded-xl bg-red-500/10 border border-red-500/20 mb-6">
        <lucide-icon [img]="XCircle" [size]="20" class="text-red-400 flex-shrink-0 mt-0.5"></lucide-icon>
        <div>
          <p class="text-red-400 font-medium">{{ error() }}</p>
          <a routerLink="/customer/bookings" class="text-red-400/70 hover:text-red-400 text-sm mt-2 inline-block">
            Return to bookings →
          </a>
        </div>
      </div>
    }

    @if (booking()) {
      <!-- Payment Cancelled Notice -->
      @if (booking()!.data.payment_cancelled_at) {
        <div class="flex items-start gap-3 p-4 rounded-xl bg-amber-500/10 border border-amber-500/20 mb-6">
          <svg xmlns="http://www.w3.org/2000/svg" class="w-5 h-5 text-amber-400 flex-shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
          <div>
            <p class="text-amber-400 font-medium text-sm">Previous payment was cancelled</p>
            <p class="text-amber-400/70 text-xs mt-1">You can try again with a different payment method</p>
          </div>
        </div>
      }

      <!-- Total Amount - Prominent -->
      <div class="bg-gradient-to-r from-[#7C5CFF]/10 to-[#3B82F6]/10 border border-[#7C5CFF]/20 rounded-2xl p-5 mb-6">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-white/60 text-xs font-medium uppercase tracking-wide mb-1">Total Amount</p>
            <p class="text-white/90 text-sm">{{ booking()!.data.service_title }}</p>
          </div>
          <p class="text-3xl font-bold text-[#7C5CFF]">R{{ booking()!.data.total_price | number:'1.0-0' }}</p>
        </div>
      </div>

      <!-- Payment Methods -->
      <div class="bg-[#0B0F14] border border-white/8 rounded-2xl p-5 sm:p-6 mb-6">
        <h2 class="text-base sm:text-lg font-semibold mb-4">Select Payment Method</h2>

        <div class="space-y-3">
          <!-- PayFast -->
          @if (settings().enablePayfast) {
            <div>
              <form ngNoForm [action]="payUrl" method="POST" class="w-full">
                <!-- Merchant credentials -->
                <input type="hidden" name="merchant_id"  [value]="merchantId" />
                <input type="hidden" name="merchant_key" [value]="merchantKey" />

                <!-- Redirect URLs -->
                <input type="hidden" name="return_url" [value]="returnUrl" />
                <input type="hidden" name="cancel_url" [value]="cancelUrl" />
                <input type="hidden" name="notify_url" [value]="notifyUrl" />

                <!-- Buyer info -->
                <input type="hidden" name="name_first"    [value]="user()!.name.split(' ')[0] || ''" />
                <input type="hidden" name="name_last"     [value]="user()!.name.split(' ').slice(1).join(' ') || ''" />
                <input type="hidden" name="email_address" [value]="user()!.email" />
                <input type="hidden" name="cell_number"   [value]="normalizedPhone" />

                <!-- Order details -->
                <input type="hidden" name="m_payment_id"     [value]="booking()!.id" />
                <input type="hidden" name="amount"           [value]="amount" />
                <input type="hidden" name="item_name"        [value]="booking()!.data.service_title" />
                <input type="hidden" name="item_description" [value]="'Booking for ' + booking()!.data.service_title" />

                <input type="hidden" name="email_confirmation" value="1" />

                @if (isTestMode) {
                  <div class="flex items-center justify-center gap-1.5 text-xs font-semibold text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2 mb-3">
                    <svg xmlns="http://www.w3.org/2000/svg" class="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                      <path stroke-linecap="round" stroke-linejoin="round" d="M9 3H5a2 2 0 00-2 2v4m6-6h10a2 2 0 012 2v4M9 3v18m0 0h10a2 2 0 002-2V9M9 21H5a2 2 0 01-2-2V9m0 0h18" />
                    </svg>
                    Sandbox / Test Mode — no real payment will be taken
                  </div>
                }

                <button
                  type="submit"
                  class="w-full text-white font-bold py-3.5 rounded-xl transition flex items-center justify-center gap-2 text-sm"
                  [class]="isTestMode ? 'bg-amber-500 hover:bg-amber-600' : 'bg-[#23a455] hover:bg-[#1a7d40]'">
                  <svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4" fill="none"
                       viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                    <path stroke-linecap="round" stroke-linejoin="round"
                          d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                  </svg>
                  {{ isTestMode ? 'Test Payment with PayFast Sandbox' : 'Pay Securely with PayFast' }}
                </button>
              </form>
            </div>
          }

          <!-- Cash on Delivery -->
          @if (settings().enableCashOnDelivery && (settings().codMaxAmount === 0 || booking()!.data.total_price <= settings().codMaxAmount)) {
            <button (click)="selectCashOnDelivery()"
                    class="w-full border border-white/8 hover:border-[#7C5CFF]/40 bg-[#070A0D] hover:bg-[#0B0F14] rounded-xl p-4 text-left transition">
              <div class="flex items-center justify-between">
                <div>
                  <p class="text-white font-medium">Cash on Delivery</p>
                  <p class="text-white/40 text-xs mt-1">Pay when the service is completed</p>
                </div>
                <lucide-icon [img]="CheckCircle" [size]="20" class="text-white/20"></lucide-icon>
              </div>
            </button>
          }

          <!-- Card on Delivery -->
          @if (settings().enableCardOnDelivery && (settings().cardOnDeliveryMaxAmount === 0 || booking()!.data.total_price <= settings().cardOnDeliveryMaxAmount)) {
            <button (click)="selectCardOnDelivery()"
                    class="w-full border border-white/8 hover:border-[#7C5CFF]/40 bg-[#070A0D] hover:bg-[#0B0F14] rounded-xl p-4 text-left transition">
              <div class="flex items-center justify-between">
                <div>
                  <p class="text-white font-medium">Card on Delivery</p>
                  <p class="text-white/40 text-xs mt-1">Pay by card when the service is completed</p>
                </div>
                <lucide-icon [img]="CheckCircle" [size]="20" class="text-white/20"></lucide-icon>
              </div>
            </button>
          }
        </div>
      </div>

      <!-- Booking Summary - Compact -->
      <div class="bg-[#0B0F14] border border-white/8 rounded-2xl p-5 sm:p-6">
        <h2 class="text-sm font-semibold text-white/60 uppercase tracking-wide mb-4">Booking Details</h2>

        <div class="flex gap-4">
          @if (booking()!.data.image_url) {
            <img [src]="booking()!.data.image_url" alt="Service"
                 class="hidden sm:block w-20 h-20 object-cover rounded-xl flex-shrink-0" />
          }

          <div class="flex-1 space-y-3">
            <div class="grid grid-cols-2 gap-3 text-sm">
              <div>
                <p class="text-white/40 text-xs mb-1 flex items-center gap-1.5">
                  <lucide-icon [img]="Calendar" [size]="11"></lucide-icon>
                  Date
                </p>
                <p class="text-white/90">{{ formatDate(booking()!.data.booking_date) }}</p>
              </div>
              <div>
                <p class="text-white/40 text-xs mb-1 flex items-center gap-1.5">
                  <lucide-icon [img]="Clock" [size]="11"></lucide-icon>
                  Time
                </p>
                <p class="text-white/90">{{ booking()!.data.booking_time }}</p>
              </div>
            </div>

            <div class="text-sm">
              <p class="text-white/40 text-xs mb-1">Duration</p>
              <p class="text-white/90">{{ booking()!.data.duration_minutes }} min</p>
            </div>

            @if (booking()!.data.customer_notes) {
              <div class="text-sm">
                <p class="text-white/40 text-xs mb-1">Notes</p>
                <p class="text-white/70 line-clamp-2">{{ booking()!.data.customer_notes }}</p>
              </div>
            }
          </div>
        </div>
      </div>
    }

  </div>
</div>
  `,
})
export class PaymentComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private collectionService = inject(CollectionDataService);
  private userService = inject(UserService);
  private settingsService = inject(CompanySettingsService);

  readonly ArrowLeft = ArrowLeft;
  readonly Clock = Clock;
  readonly Calendar = Calendar;
  readonly CheckCircle = CheckCircle;
  readonly XCircle = XCircle;

  booking = signal<ICollectionData<BookingData> | null>(null);
  user = signal(this.userService.getUser);
  settings = this.settingsService.settings;
  loading = signal(true);
  error = signal('');

  get merchantId() {
    const s = this.settings();
    return s.payfastTestMode ? s.payfastSandboxMerchantId : s.payfastLiveMerchantId;
  }

  get merchantKey() {
    const s = this.settings();
    return s.payfastTestMode ? s.payfastSandboxMerchantKey : s.payfastLiveMerchantKey;
  }

  get payUrl() {
    return this.settings().payfastTestMode
      ? 'https://sandbox.payfast.co.za/eng/process'
      : 'https://www.payfast.co.za/eng/process';
  }

  get isTestMode() { return this.settings().payfastTestMode; }
  get host() { return window.location.origin; }
  get returnUrl() { return `${this.host}/customer/payment-callback/${this.booking()?.id}`; }
  get cancelUrl() { return `${this.host}/customer/payment/${this.booking()?.id}?cancelled=true`; }
  get notifyUrl() { return `${this.host}/api/payfast-notify`; }

  get normalizedPhone(): string {
    let p = (this.user()?.phone ?? '').replace(/[\s\-]/g, '');
    if (p.startsWith('+27')) p = '0' + p.slice(3);
    return p;
  }

  get amount(): string {
    return (this.booking()?.data.total_price ?? 0).toFixed(2);
  }

  ngOnInit() {
    this.settingsService.load();

    const bookingId = this.route.snapshot.paramMap.get('id');
    if (!bookingId) {
      this.error.set('Invalid booking ID');
      this.loading.set(false);
      return;
    }

    // Check if payment was cancelled
    const wasCancelled = this.route.snapshot.queryParamMap.get('cancelled') === 'true';

    this.collectionService.getDataById(parseInt(bookingId)).subscribe({
      next: (booking: ICollectionData<BookingData>) => {
        if (!booking) {
          this.error.set('Booking not found');
          this.loading.set(false);
          return;
        }

        // Verify it's the user's booking
        const user = this.userService.getUser;
        if (booking.data.customer_id !== user?.id) {
          this.error.set('Unauthorized access');
          this.loading.set(false);
          return;
        }

        // If payment was cancelled, update booking with cancellation timestamp
        if (wasCancelled && !booking.data.payment_cancelled_at) {
          const updated: ICollectionData<BookingData> = {
            ...booking,
            data: {
              ...booking.data,
              payment_cancelled_at: new Date().toISOString(),
            },
          };

          this.collectionService.save(updated).subscribe({
            next: (savedBooking) => {
              this.booking.set(savedBooking);
              this.loading.set(false);
            },
            error: () => {
              // Even if save fails, still show the booking
              this.booking.set(booking);
              this.loading.set(false);
            },
          });
        } else {
          this.booking.set(booking);
          this.loading.set(false);
        }
      },
      error: () => {
        this.error.set('Failed to load booking');
        this.loading.set(false);
      },
    });
  }

  formatDate(dateStr: string): string {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-ZA', { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' });
  }

  selectCashOnDelivery() {
    // Update booking with payment method
    const updated = { ...this.booking()! };
    updated.data = { ...updated.data, payment_method: 'cash_on_delivery' as any };

    this.collectionService.save(updated).subscribe({
      next: () => {
        this.router.navigate(['/customer/bookings'], { queryParams: { payment: 'deferred' } });
      },
      error: () => {
        this.error.set('Failed to update booking');
      },
    });
  }

  selectCardOnDelivery() {
    // Update booking with payment method
    const updated = { ...this.booking()! };
    updated.data = { ...updated.data, payment_method: 'card_on_delivery' as any };

    this.collectionService.save(updated).subscribe({
      next: () => {
        this.router.navigate(['/customer/bookings'], { queryParams: { payment: 'deferred' } });
      },
      error: () => {
        this.error.set('Failed to update booking');
      },
    });
  }
}
