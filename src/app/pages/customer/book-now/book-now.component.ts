import { Component, EventEmitter, inject, Input, OnChanges, Output, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { LucideAngularModule, Clock, CheckCircle, DollarSign, Tag } from 'lucide-angular';
import { forkJoin, Observable } from 'rxjs';
import { CollectionDataService } from '../../../../services/collection.data.service';
import { CollectionNames, ICollectionData } from '../../../../models/ICollection';
import { ServiceData } from '../../../../models/service.model';
import { BookingData } from '../../../../models/booking.model';
import { UserService } from '../../../../services/user.service';
import { EmailService } from '../../../../services/email.service';
import { CompanySettingsService } from '../../../services/company-settings.service';
import { DrawerComponent } from '../../../../shared/components/drawer/drawer.component';

@Component({
  selector: 'app-book-now',
  standalone: true,
  imports: [CommonModule, FormsModule, LucideAngularModule, DrawerComponent],
  template: `
<app-drawer [open]="open" title="Book Service" (closed)="close()">
  @if (service) {
    <div class="p-5 sm:p-6 space-y-5">

      <!-- Service summary card -->
      <div class="rounded-2xl border border-white/5 p-4" style="background-color:#0B0F14">
        <p class="text-white/90 font-semibold text-sm mb-2">{{ service.data.title }}</p>
        <div class="flex items-center gap-4 flex-wrap">
          <span class="flex items-center gap-1.5 text-white/40 text-xs">
            <lucide-icon [img]="Clock" [size]="11"></lucide-icon>
            {{ service.data.duration_minutes }} min
          </span>
          <span class="flex items-center gap-1.5 text-[#7C5CFF] font-bold text-sm">
            <lucide-icon [img]="DollarSign" [size]="13"></lucide-icon>
            {{ service.data.pricing_model === 'starting_at' ? 'From ' : '' }}R {{ service.data.price | number:'1.0-0' }}
          </span>
        </div>
        @if (service.data.description) {
          <p class="text-white/30 text-xs mt-2 leading-relaxed line-clamp-2">{{ service.data.description }}</p>
        }
      </div>

      <!-- Date -->
      <div>
        <label class="text-white/40 text-xs font-medium block mb-2">Preferred Date <span class="text-red-400">*</span></label>
        <input type="date" [(ngModel)]="bookDate" [min]="today"
               class="w-full bg-[#0B0F14] border border-white/8 rounded-xl px-4 py-2.5 text-white/70 text-sm outline-none focus:border-[#7C5CFF]/40 transition cursor-pointer"
               style="color-scheme: dark">
      </div>

      <!-- Time -->
      <div>
        <label class="text-white/40 text-xs font-medium block mb-2">Preferred Time <span class="text-red-400">*</span></label>
        <div class="grid grid-cols-3 sm:grid-cols-4 gap-2">
          @for (slot of timeSlots; track slot) {
            <button (click)="bookTime = slot"
                    class="py-2 rounded-xl text-xs font-medium border transition cursor-pointer"
                    [ngClass]="bookTime === slot
                      ? 'border-[#7C5CFF]/40 bg-[#7C5CFF]/10 text-[#7C5CFF]'
                      : 'border-white/8 text-white/40 hover:bg-white/5 hover:text-white/60'">
              {{ slot }}
            </button>
          }
        </div>
      </div>

      <!-- Notes -->
      <div>
        <label class="text-white/40 text-xs font-medium block mb-2">Notes <span class="text-white/20">(optional)</span></label>
        <textarea [(ngModel)]="bookNotes" rows="3"
                  placeholder="Any special requests or instructions for the provider…"
                  class="w-full bg-[#0B0F14] border border-white/8 rounded-xl px-4 py-2.5 text-white/70 text-sm placeholder-white/20 outline-none focus:border-[#7C5CFF]/40 transition resize-none"></textarea>
      </div>

      <!-- Error -->
      @if (error()) {
        <p class="text-red-400 text-sm rounded-xl bg-red-500/8 border border-red-500/20 px-4 py-2.5">{{ error() }}</p>
      }

      <!-- Success -->
      @if (success()) {
        <div class="rounded-xl bg-emerald-500/10 border border-emerald-500/20 px-4 py-3 flex items-center gap-2">
          <lucide-icon [img]="CheckCircle" [size]="16" class="text-emerald-400 flex-shrink-0"></lucide-icon>
          <p class="text-emerald-400 text-sm font-medium">Booking request sent! We'll notify you when confirmed.</p>
        </div>
      }

      @if (!success()) {
        <button (click)="confirm()"
                [disabled]="saving() || !bookDate || !bookTime"
                class="w-full py-3 rounded-xl text-white text-sm font-semibold cursor-pointer disabled:opacity-40 transition"
                style="background: linear-gradient(135deg,#7C5CFF,#3B82F6)">
          {{ saving() ? 'Sending request…' : 'Confirm Booking' }}
        </button>
      }

    </div>
  }
</app-drawer>
  `,
})
export class BookNowComponent implements OnChanges {
  @Input() service: ICollectionData<ServiceData> | null = null;
  @Input() open = false;
  @Output() booked = new EventEmitter<void>();
  @Output() closed = new EventEmitter<void>();

  private collectionService = inject(CollectionDataService);
  private userService = inject(UserService);
  private emailService = inject(EmailService);
  private settingsService = inject(CompanySettingsService);
  private router = inject(Router);

  readonly Clock = Clock;
  readonly CheckCircle = CheckCircle;
  readonly DollarSign = DollarSign;
  readonly Tag = Tag;

  bookDate = '';
  bookTime = '';
  bookNotes = '';
  saving = signal(false);
  error = signal('');
  success = signal(false);

  timeSlots = [
    '08:00', '08:30', '09:00', '09:30', '10:00', '10:30',
    '11:00', '11:30', '12:00', '12:30', '13:00', '13:30',
    '14:00', '14:30', '15:00', '15:30', '16:00', '16:30',
    '17:00', '17:30',
  ];

  get today(): string {
    return new Date().toISOString().split('T')[0];
  }

  ngOnChanges() {
    if (!this.open) this.reset();
  }

  close() {
    this.closed.emit();
  }

  confirm() {
    const user = this.userService.getUser;
    if (!user || !this.service || !this.bookDate || !this.bookTime) return;

    this.saving.set(true);
    this.error.set('');

    const booking: ICollectionData<BookingData> = {
      id: 0,
      collection_id: CollectionNames.Bookings,
      parent_id: user.id,
      user_ref_id: this.service.parent_id,    // provider user id — for list({ userRefId })
      entity_ref_id: this.service.id,          // service id — for efficient lookup
      website_id: CollectionNames.WebsiteId,
      data: {
        service_id: this.service.id,
        provider_id: this.service.parent_id,
        customer_id: user.id,
        booking_date: this.bookDate,
        booking_time: this.bookTime,
        duration_minutes: this.service.data.duration_minutes,
        total_price: this.service.data.price,
        status: 'pending',
        service_title: this.service.data.title,
        customer_name: user.name,
        ...(this.service.data.image_url ? { image_url: this.service.data.image_url } : {}),
        ...(this.bookNotes ? { customer_notes: this.bookNotes } : {}),
      },
    };

    this.collectionService.save(booking).subscribe({
      next: (saved) => {
        this.saving.set(false);
        this.success.set(true);

        // Send email notifications (non-blocking)
        this.sendBookingNotifications(saved);

        setTimeout(() => {
          this.booked.emit();
          // Redirect to payment page with the booking ID
          this.router.navigate(['/customer/payment', saved.id]);
          this.reset();
        }, 1000);
      },
      error: () => {
        this.saving.set(false);
        this.error.set('Failed to send booking request. Please try again.');
      },
    });
  }

  private sendBookingNotifications(booking: ICollectionData<BookingData>) {
    const settings = this.settingsService.settings();
    const user = this.userService.getUser;

    if (!settings.notifyOnNewBooking || !user?.email) return;

    const emails: Observable<any>[] = [];

    // 1. Send confirmation to customer
    emails.push(this.emailService.sendBookingConfirmationToCustomer(booking, user.email));

    // 2. Send notification to admin
    if (settings.adminEmail) {
      emails.push(this.emailService.sendNewBookingNotificationToAdmin(booking));
    }

    // 3. Fetch provider email and send notification
    if (booking.data.provider_id) {
      this.userService.getUserById(booking.data.provider_id).subscribe({
        next: (provider) => {
          if (provider?.email) {
            this.emailService.sendNewBookingNotificationToProvider(booking, provider.email).subscribe({
              next: () => console.log('Provider notification sent'),
              error: (err) => console.error('Failed to send provider notification:', err),
            });
          }
        },
        error: (err) => console.error('Failed to fetch provider:', err),
      });
    }

    // Send customer and admin emails
    if (emails.length > 0) {
      forkJoin(emails).subscribe({
        next: () => console.log('Booking notifications sent'),
        error: (err) => console.error('Failed to send some notifications:', err),
      });
    }
  }

  reset() {
    this.bookDate = '';
    this.bookTime = '';
    this.bookNotes = '';
    this.saving.set(false);
    this.error.set('');
    this.success.set(false);
  }
}
