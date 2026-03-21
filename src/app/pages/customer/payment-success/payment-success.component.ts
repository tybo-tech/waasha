import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { LucideAngularModule, CheckCircle2, Calendar, Clock, ArrowRight } from 'lucide-angular';
import { CollectionDataService } from '../../../../services/collection.data.service';
import { ICollectionData } from '../../../../models/ICollection';
import { BookingData } from '../../../../models/booking.model';

@Component({
  selector: 'app-payment-success',
  standalone: true,
  imports: [CommonModule, RouterLink, LucideAngularModule],
  template: `
<div class="min-h-screen bg-[#070A0D] text-white flex items-center justify-center p-6">
  <div class="max-w-md w-full">

    @if (loading()) {
      <div class="text-center">
        <div class="animate-spin rounded-full h-12 w-12 border-4 border-white/20 border-t-[#7C5CFF] mx-auto"></div>
      </div>
    }

    @if (booking()) {
      <!-- Success Icon -->
      <div class="text-center mb-8">
        <div class="w-20 h-20 bg-emerald-500/10 border-4 border-emerald-500/20 rounded-full flex items-center justify-center mx-auto mb-4 animate-pulse">
          <lucide-icon [img]="CheckCircle2" [size]="40" class="text-emerald-400"></lucide-icon>
        </div>
        <h1 class="text-2xl sm:text-3xl font-bold mb-2">Payment Successful!</h1>
        <p class="text-white/60 text-sm">Your booking has been confirmed</p>
      </div>

      <!-- Booking Details Card -->
      <div class="bg-[#0B0F14] border border-white/8 rounded-2xl p-6 mb-6">
        <h2 class="text-sm font-semibold text-white/60 uppercase tracking-wide mb-4">Booking Confirmed</h2>

        @if (booking()!.data.image_url) {
          <img [src]="booking()!.data.image_url" alt="Service"
               class="w-full h-32 object-cover rounded-xl mb-4" />
        }

        <div class="space-y-3">
          <div>
            <p class="text-white/40 text-xs mb-1">Service</p>
            <p class="text-white font-medium">{{ booking()!.data.service_title }}</p>
          </div>

          <div class="grid grid-cols-2 gap-3">
            <div>
              <p class="text-white/40 text-xs mb-1 flex items-center gap-1.5">
                <lucide-icon [img]="Calendar" [size]="11"></lucide-icon>
                Date
              </p>
              <p class="text-white/90 text-sm">{{ formatDate(booking()!.data.booking_date) }}</p>
            </div>
            <div>
              <p class="text-white/40 text-xs mb-1 flex items-center gap-1.5">
                <lucide-icon [img]="Clock" [size]="11"></lucide-icon>
                Time
              </p>
              <p class="text-white/90 text-sm">{{ booking()!.data.booking_time }}</p>
            </div>
          </div>

          <div class="pt-3 border-t border-white/8">
            <div class="flex items-center justify-between">
              <span class="text-white/60 text-sm">Amount Paid</span>
              <span class="text-xl font-bold text-emerald-400">R{{ booking()!.data.total_price | number:'1.0-0' }}</span>
            </div>
          </div>

          @if (booking()!.data.payfast_payment_id) {
            <div class="pt-3 border-t border-white/8">
              <p class="text-white/40 text-xs mb-1">Payment Reference</p>
              <p class="text-white/70 text-sm font-mono">{{ booking()!.data.payfast_payment_id }}</p>
            </div>
          }
        </div>
      </div>

      <!-- Next Steps -->
      <div class="bg-[#7C5CFF]/10 border border-[#7C5CFF]/20 rounded-2xl p-5 mb-6">
        <h3 class="text-white font-semibold mb-2 text-sm">What's Next?</h3>
        <ul class="space-y-2 text-white/70 text-sm">
          <li class="flex items-start gap-2">
            <span class="text-[#7C5CFF] mt-0.5">•</span>
            <span>You'll receive a confirmation email shortly</span>
          </li>
          <li class="flex items-start gap-2">
            <span class="text-[#7C5CFF] mt-0.5">•</span>
            <span>The provider will confirm your booking time</span>
          </li>
          <li class="flex items-start gap-2">
            <span class="text-[#7C5CFF] mt-0.5">•</span>
            <span>You can track your booking status in "My Bookings"</span>
          </li>
        </ul>
      </div>

      <!-- Actions -->
      <div class="space-y-3">
        <a routerLink="/customer/bookings"
           class="flex items-center justify-center gap-2 w-full py-3 rounded-xl text-white text-sm font-semibold transition bg-gradient-to-r from-[#7C5CFF] to-[#3B82F6] hover:opacity-90">
          View My Bookings
          <lucide-icon [img]="ArrowRight" [size]="16"></lucide-icon>
        </a>

        <a routerLink="/customer"
           class="block text-center w-full py-3 rounded-xl text-white/60 hover:text-white/90 text-sm font-medium transition border border-white/8 hover:bg-white/5">
          Back to Home
        </a>
      </div>
    }

  </div>
</div>
  `,
})
export class PaymentSuccessComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private collectionService = inject(CollectionDataService);

  readonly CheckCircle2 = CheckCircle2;
  readonly Calendar = Calendar;
  readonly Clock = Clock;
  readonly ArrowRight = ArrowRight;

  booking = signal<ICollectionData<BookingData> | null>(null);
  loading = signal(true);

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');
    if (!id) {
      this.loading.set(false);
      return;
    }

    this.collectionService.getDataById(parseInt(id)).subscribe({
      next: (booking: ICollectionData<BookingData>) => {
        this.booking.set(booking);
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
      },
    });
  }

  formatDate(dateStr: string): string {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-ZA', {
      weekday: 'short',
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  }
}
