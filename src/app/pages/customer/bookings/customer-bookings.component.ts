import { Component, inject, signal, computed, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { forkJoin, Observable } from 'rxjs';
import {
  LucideAngularModule,
  Calendar, Clock, DollarSign, CheckCircle, XCircle, X, CheckCircle2,
  CreditCard,
} from 'lucide-angular';
import { CollectionDataService } from '../../../../services/collection.data.service';
import { CollectionNames, ICollectionData } from '../../../../models/ICollection';
import { BookingData, BookingStatus } from '../../../../models/booking.model';
import { UserService } from '../../../../services/user.service';
import { EmailService } from '../../../../services/email.service';
import { CompanySettingsService } from '../../../services/company-settings.service';
import { DrawerComponent } from '../../../../shared/components/drawer/drawer.component';
import { BookingCardComponent } from '../../../../shared/components/booking-card/booking-card.component';

@Component({
  selector: 'app-customer-bookings',
  standalone: true,
  imports: [CommonModule, LucideAngularModule, DrawerComponent, BookingCardComponent],
  template: `
<!-- Detail drawer -->
<app-drawer [open]="drawerOpen" title="Booking Details" (closed)="closeDrawer()">
  @if (selected) {
    <div class="p-5 sm:p-6 space-y-5">
      <div class="flex items-center gap-2 px-4 py-3 rounded-xl border"
           [ngClass]="statusConfig[selected.data.status]?.banner">
        <span class="w-2 h-2 rounded-full flex-shrink-0" [ngClass]="statusConfig[selected.data.status]?.dot"></span>
        <span class="text-sm font-semibold">{{ statusConfig[selected.data.status]?.label }}</span>
      </div>

      <div class="rounded-2xl border border-white/5 divide-y divide-white/5" style="background-color:#0B0F14">
        <div class="flex items-center justify-between px-4 py-3">
          <span class="text-white/40 text-xs">Service</span>
          <span class="text-white/80 text-sm font-medium">{{ selected.data.service_title ?? '—' }}</span>
        </div>
        <div class="flex items-center justify-between px-4 py-3">
          <span class="text-white/40 text-xs">Provider</span>
          <span class="text-white/80 text-sm font-medium">{{ selected.data.provider_name ?? '#' + selected.data.provider_id }}</span>
        </div>
        <div class="flex items-center justify-between px-4 py-3">
          <span class="text-white/40 text-xs">Date & Time</span>
          <span class="text-white/80 text-sm font-medium">{{ selected.data.booking_date }} at {{ selected.data.booking_time }}</span>
        </div>
        <div class="flex items-center justify-between px-4 py-3">
          <span class="text-white/40 text-xs">Duration</span>
          <span class="text-white/80 text-sm font-medium">{{ selected.data.duration_minutes }} min</span>
        </div>
        <div class="flex items-center justify-between px-4 py-3">
          <span class="text-white/40 text-xs">Total</span>
          <span class="text-[#3B82F6] font-bold text-base">R {{ selected.data.total_price | number:'1.0-0' }}</span>
        </div>
      </div>

      <!-- Payment Information -->
      <div class="rounded-xl border overflow-hidden"
           [ngClass]="selected.data.payment_confirmed_at
             ? 'border-emerald-500/30 bg-emerald-500/5'
             : 'border-amber-500/30 bg-amber-500/5'">
        <div class="flex items-center gap-2.5 px-4 py-2.5 border-b"
             [ngClass]="selected.data.payment_confirmed_at
               ? 'border-emerald-500/20 bg-emerald-500/8'
               : 'border-amber-500/20 bg-amber-500/8'">
          <lucide-icon
            [img]="selected.data.payment_confirmed_at ? CheckCircle2 : Clock"
            [size]="16"
            [ngClass]="selected.data.payment_confirmed_at ? 'text-emerald-400' : 'text-amber-400'">
          </lucide-icon>
          <span class="text-sm font-semibold"
                [ngClass]="selected.data.payment_confirmed_at ? 'text-emerald-400' : 'text-amber-400'">
            {{ selected.data.payment_confirmed_at ? 'Payment Confirmed' : 'Payment Pending' }}
          </span>
        </div>
        <div class="px-4 py-3 space-y-2">
          @if (selected.data.payment_method) {
            <div class="flex items-center justify-between text-xs">
              <span class="text-white/40">Payment Method</span>
              <span class="text-white/80 font-medium">
                @if (selected.data.payment_method === 'payfast') { PayFast }
                @else if (selected.data.payment_method === 'cash_on_delivery') { Cash on Delivery }
                @else if (selected.data.payment_method === 'card_on_delivery') { Card on Delivery }
                @else { {{ selected.data.payment_method }} }
              </span>
            </div>
          }
          @if (selected.data.payfast_payment_id) {
            <div class="flex items-center justify-between text-xs">
              <span class="text-white/40">Payment Reference</span>
              <span class="text-white/80 font-mono text-[10px]">{{ selected.data.payfast_payment_id }}</span>
            </div>
          }
          @if (selected.data.payment_confirmed_at) {
            <div class="flex items-center justify-between text-xs">
              <span class="text-white/40">Confirmed At</span>
              <span class="text-white/80">{{ selected.data.payment_confirmed_at | date:'short' }}</span>
            </div>
          }
          @if (selected.data.payment_cancelled_at) {
            <div class="flex items-center justify-between text-xs">
              <span class="text-white/40">Payment Cancelled</span>
              <span class="text-red-400">{{ selected.data.payment_cancelled_at | date:'short' }}</span>
            </div>
          }
          @if (!selected.data.payment_confirmed_at && !selected.data.payment_method) {
            <p class="text-white/40 text-xs">Awaiting payment</p>
          }
        </div>
      </div>

      @if (selected.data.customer_notes) {
        <div class="rounded-xl bg-white/3 border border-white/5 px-4 py-3">
          <p class="text-white/30 text-xs mb-1.5 uppercase tracking-wider font-medium">Your Notes</p>
          <p class="text-white/60 text-sm leading-relaxed">{{ selected.data.customer_notes }}</p>
        </div>
      }

      @if (selected.data.status === 'pending') {
        <button (click)="cancel(selected!)"
                [disabled]="updating()"
                class="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl border border-red-500/20 bg-red-500/8 text-red-400 text-sm font-semibold transition cursor-pointer disabled:opacity-50 hover:bg-red-500/15">
          <lucide-icon [img]="XCircle" [size]="16"></lucide-icon>
          Cancel Booking
        </button>
      }
    </div>
  }
</app-drawer>

<!-- Main content -->
<div class="space-y-6">

  @if (loading()) {
    <div class="flex items-center justify-center py-20">
      <div class="w-6 h-6 border-2 border-[#3B82F6]/30 border-t-[#3B82F6] rounded-full animate-spin"></div>
    </div>
  }

  @if (!loading()) {
    <!-- Upcoming / Active -->
    @if (upcoming().length) {
      <div>
        <h2 class="text-white/60 text-xs font-semibold tracking-widest uppercase mb-3">Upcoming</h2>
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          @for (b of upcoming(); track b.id) {
            <app-booking-card
              [booking]="b"
              mode="customer"
              [updating]="updating()"
              (cardClicked)="openDetail($event)"
              (cancelled)="cancel($event)">
            </app-booking-card>
          }
        </div>
      </div>
    }

    <!-- Past Bookings -->
    @if (past().length) {
      <div>
        <h2 class="text-white/60 text-xs font-semibold tracking-widest uppercase mb-3">Past Bookings</h2>
        <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          @for (b of past(); track b.id) {
            <app-booking-card
              [booking]="b"
              mode="customer"
              (cardClicked)="openDetail($event)">
            </app-booking-card>
          }
        </div>
      </div>
    }

    <!-- Empty state -->
    @if (upcoming().length === 0 && past().length === 0) {
      <div class="rounded-2xl border border-white/5 p-10 text-center" style="background-color:#121821">
        <div class="w-14 h-14 rounded-2xl bg-[#3B82F6]/10 flex items-center justify-center mx-auto mb-4">
          <lucide-icon [img]="Calendar" [size]="24" class="text-[#3B82F6]"></lucide-icon>
        </div>
        <p class="text-white/60 font-medium mb-1">No bookings yet</p>
        <p class="text-white/30 text-sm">Browse services and book your first appointment</p>
      </div>
    }
  }

</div>
  `,
})
export class CustomerBookingsComponent implements OnInit {
  private collectionService = inject(CollectionDataService);
  private userService = inject(UserService);
  private emailService = inject(EmailService);
  private settingsService = inject(CompanySettingsService);

  readonly Calendar = Calendar;
  readonly Clock = Clock;
  readonly DollarSign = DollarSign;
  readonly CheckCircle = CheckCircle;
  readonly CheckCircle2 = CheckCircle2;
  readonly XCircle = XCircle;
  readonly X = X;
  readonly CreditCard = CreditCard;

  loading = signal(true);
  updating = signal(false);
  bookings = signal<ICollectionData<BookingData>[]>([]);
  drawerOpen = false;
  selected: ICollectionData<BookingData> | null = null;

  upcoming = computed(() =>
    this.bookings().filter(b =>
      b.data.status === 'pending' || b.data.status === 'accepted' || b.data.status === 'in_progress'
    )
  );

  past = computed(() =>
    this.bookings().filter(b =>
      b.data.status === 'completed' || b.data.status === 'cancelled'
    )
  );

  statusConfig: Record<string, { label: string; cls: string; banner: string; dot: string }> = {
    pending:     { label: 'Pending',     cls: 'bg-amber-500/15 text-amber-400 border-amber-500/20',       banner: 'bg-amber-500/10 border-amber-500/20 text-amber-400',       dot: 'bg-amber-400'  },
    accepted:    { label: 'Confirmed',   cls: 'bg-[#3B82F6]/15 text-blue-400 border-blue-500/20',         banner: 'bg-[#3B82F6]/10 border-blue-500/20 text-blue-400',         dot: 'bg-blue-400'   },
    in_progress: { label: 'In Progress', cls: 'bg-[#7C5CFF]/15 text-purple-400 border-purple-500/20',     banner: 'bg-[#7C5CFF]/10 border-purple-500/20 text-purple-400',     dot: 'bg-purple-400' },
    completed:   { label: 'Completed',   cls: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/20', banner: 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400', dot: 'bg-emerald-400'},
    cancelled:   { label: 'Cancelled',   cls: 'bg-red-500/15 text-red-400 border-red-500/20',             banner: 'bg-red-500/10 border-red-500/20 text-red-400',             dot: 'bg-red-400'    },
  };

  ngOnInit() {
    this.load();
  }

  load() {
    const customerId = this.userService.getUser?.id;
    if (!customerId) { this.loading.set(false); return; }

    this.collectionService.list<BookingData>(CollectionNames.Bookings, {
      parentId: customerId,
      sortBy: 'id',
      sortOrder: 'DESC',
    }).subscribe({
      next: (data) => {
        this.bookings.set(data as ICollectionData<BookingData>[]);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  openDetail(b: ICollectionData<BookingData>) {
    this.selected = b;
    this.drawerOpen = true;
  }

  closeDrawer() {
    this.drawerOpen = false;
    this.selected = null;
  }

  cancel(b: ICollectionData<BookingData>) {
    if (!confirm('Cancel this booking?')) return;
    this.updating.set(true);
    const updated: ICollectionData<BookingData> = {
      ...b, data: { ...b.data, status: 'cancelled' },
    };
    this.collectionService.updateData(updated).subscribe({
      next: (saved) => {
        this.bookings.update(list =>
          list.map(x => x.id === saved.id ? saved as ICollectionData<BookingData> : x)
        );
        this.updating.set(false);

        // Send cancellation notifications (non-blocking)
        this.sendStatusChangeNotifications(saved as ICollectionData<BookingData>, 'cancelled');

        this.closeDrawer();
      },
      error: () => this.updating.set(false),
    });
  }

  private sendStatusChangeNotifications(booking: ICollectionData<BookingData>, newStatus: BookingStatus) {
    const settings = this.settingsService.settings();
    const customer = this.userService.getUser;

    if (!settings.notifyOnStatusChange) return;

    const emails: Observable<any>[] = [];

    // 1. Send notification to admin
    if (settings.adminEmail) {
      emails.push(this.emailService.sendBookingStatusUpdateToAdmin(booking, newStatus));
    }

    // 2. Send notification to customer
    if (customer?.email) {
      emails.push(this.emailService.sendBookingStatusUpdateToCustomer(booking, newStatus, customer.email));
    }

    // 3. Send notification to provider
    if (booking.data.provider_id) {
      this.userService.getUserById(booking.data.provider_id).subscribe({
        next: (provider) => {
          if (provider?.email) {
            this.emailService.sendBookingStatusUpdateToProvider(booking, newStatus, provider.email).subscribe({
              next: () => console.log('Provider status notification sent'),
              error: (err) => console.error('Failed to send provider notification:', err),
            });
          }
        },
        error: (err) => console.error('Failed to fetch provider:', err),
      });
    }

    // Send parallel emails
    if (emails.length > 0) {
      forkJoin(emails).subscribe({
        next: () => console.log('Cancellation notifications sent'),
        error: (err) => console.error('Failed to send some notifications:', err),
      });
    }
  }

  initials(name?: string): string {
    if (!name) return '?';
    return name.split(' ').map(w => w[0]).slice(0, 2).join('').toUpperCase();
  }
}
