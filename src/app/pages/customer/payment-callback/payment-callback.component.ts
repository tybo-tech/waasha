import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { CollectionDataService } from '../../../../services/collection.data.service';
import { ICollectionData, CollectionNames } from '../../../../models/ICollection';
import { BookingData } from '../../../../models/booking.model';

@Component({
  selector: 'app-payment-callback',
  standalone: true,
  imports: [CommonModule],
  template: `
<div class="min-h-screen bg-[#070A0D] text-white flex items-center justify-center p-6">
  <div class="max-w-md w-full text-center">
    @if (processing()) {
      <div class="mb-6">
        <div class="animate-spin rounded-full h-16 w-16 border-4 border-white/20 border-t-[#7C5CFF] mx-auto"></div>
      </div>
      <h1 class="text-2xl font-bold mb-2">Processing Payment...</h1>
      <p class="text-white/50 text-sm">Please wait while we confirm your payment</p>
    }

    @if (error()) {
      <div class="bg-red-500/10 border border-red-500/20 rounded-2xl p-6 mb-6">
        <svg xmlns="http://www.w3.org/2000/svg" class="w-16 h-16 mx-auto mb-4 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
          <path stroke-linecap="round" stroke-linejoin="round" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        <h1 class="text-2xl font-bold mb-2 text-red-400">Payment Processing Failed</h1>
        <p class="text-white/70 text-sm mb-6">{{ error() }}</p>
        <button (click)="retryPayment()"
                class="px-6 py-3 rounded-xl bg-red-500 hover:bg-red-600 text-white font-semibold transition">
          Try Again
        </button>
      </div>
    }
  </div>
</div>
  `,
})
export class PaymentCallbackComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private collectionService = inject(CollectionDataService);

  processing = signal(true);
  error = signal('');
  private bookingId: number | null = null;

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');
    if (!id) {
      this.error.set('Invalid booking ID');
      this.processing.set(false);
      return;
    }

    this.bookingId = parseInt(id);

    // Get PayFast parameters from query string
    const queryParams = this.route.snapshot.queryParams;
    const paymentId = queryParams['m_payment_id'];
    const paymentStatus = queryParams['payment_status'];

    // Verify payment and update booking
    this.verifyAndUpdateBooking(this.bookingId, paymentId, paymentStatus);
  }

  private verifyAndUpdateBooking(bookingId: number, paymentId: string, paymentStatus: string) {
    this.collectionService.getDataById(bookingId).subscribe({
      next: (booking: ICollectionData<BookingData>) => {
        if (!booking) {
          this.error.set('Booking not found');
          this.processing.set(false);
          return;
        }

        // Update booking with payment confirmation
        const updated: ICollectionData<BookingData> = {
          ...booking,
          data: {
            ...booking.data,
            payment_method: 'payfast',
            payment_status: paymentStatus === 'COMPLETE' ? 'paid' : 'failed',
            payfast_payment_id: paymentId,
            payfast_payment_status: paymentStatus,
            payment_confirmed_at: new Date().toISOString(),
          },
        };

        this.collectionService.save(updated).subscribe({
          next: () => {
            // Navigate to success screen
            this.router.navigate(['/customer/payment-success', bookingId]);
          },
          error: () => {
            this.error.set('Failed to update booking. Please contact support.');
            this.processing.set(false);
          },
        });
      },
      error: () => {
        this.error.set('Failed to load booking details');
        this.processing.set(false);
      },
    });
  }

  retryPayment() {
    if (this.bookingId) {
      this.router.navigate(['/customer/payment', this.bookingId]);
    }
  }
}
