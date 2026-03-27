import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { forkJoin, Observable } from 'rxjs';
import {
  LucideAngularModule,
  Calendar, Clock, DollarSign, User, ChevronDown,
  CheckCircle, XCircle, PlayCircle, Check, X, MessageSquare,
  AlertCircle, CheckCircle2, CreditCard,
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
  selector: 'app-provider-bookings',
  standalone: true,
  imports: [CommonModule, FormsModule, LucideAngularModule, DrawerComponent, BookingCardComponent],
  template: `
<!-- Booking Detail Drawer -->
<app-drawer [open]="drawerOpen" title="Booking Details" (closed)="closeDrawer()">
  @if (selected) {
    <div class="p-5 sm:p-6 space-y-5">

      <!-- Status banner -->
      <div class="flex items-center gap-2 px-4 py-3 rounded-xl border"
           [ngClass]="statusConfig[selected.data.status]?.banner">
        <span class="w-2 h-2 rounded-full flex-shrink-0" [ngClass]="statusConfig[selected.data.status]?.dot"></span>
        <span class="text-sm font-semibold">{{ statusConfig[selected.data.status]?.label }}</span>
      </div>

      <!-- Info grid -->
      <div class="rounded-2xl border border-[#eadfca] divide-y divide-[#efe5d3]" style="background-color:#fbf8f1">
        <div class="flex items-center justify-between px-4 py-3">
          <span class="text-[#708381] text-xs">Service</span>
          <span class="text-[#173634] text-sm font-medium">{{ selected.data.service_title ?? '—' }}</span>
        </div>
        <div class="flex items-center justify-between px-4 py-3">
          <span class="text-[#708381] text-xs">Customer</span>
          <span class="text-[#173634] text-sm font-medium">{{ selected.data.customer_name ?? '#' + selected.data.customer_id }}</span>
        </div>
        <div class="flex items-center justify-between px-4 py-3">
          <span class="text-[#708381] text-xs">Date & Time</span>
          <span class="text-[#173634] text-sm font-medium">{{ selected.data.booking_date }} at {{ selected.data.booking_time }}</span>
        </div>
        <div class="flex items-center justify-between px-4 py-3">
          <span class="text-[#708381] text-xs">Duration</span>
          <span class="text-[#173634] text-sm font-medium">{{ selected.data.duration_minutes }} min</span>
        </div>
        <div class="flex items-center justify-between px-4 py-3">
          <span class="text-[#708381] text-xs">Total Price</span>
          <span class="text-[#0e7975] font-bold text-base">R {{ selected.data.total_price | number:'1.0-0' }}</span>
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
              <span class="text-[#708381]">Payment Method</span>
              <span class="text-[#173634] font-medium">
                @if (selected.data.payment_method === 'payfast') { PayFast }
                @else if (selected.data.payment_method === 'cash_on_delivery') { Cash on Delivery }
                @else if (selected.data.payment_method === 'card_on_delivery') { Card on Delivery }
                @else { {{ selected.data.payment_method }} }
              </span>
            </div>
          }
          @if (selected.data.payfast_payment_id) {
            <div class="flex items-center justify-between text-xs">
              <span class="text-[#708381]">Payment Reference</span>
              <span class="text-[#173634] font-mono text-[10px]">{{ selected.data.payfast_payment_id }}</span>
            </div>
          }
          @if (selected.data.payment_status) {
            <div class="flex items-center justify-between text-xs">
              <span class="text-[#708381]">PayFast Status</span>
              <span class="text-[#173634] uppercase text-[10px]">{{ selected.data.payment_status }}</span>
            </div>
          }
          @if (selected.data.payment_confirmed_at) {
            <div class="flex items-center justify-between text-xs">
              <span class="text-[#708381]">Confirmed At</span>
              <span class="text-[#173634]">{{ selected.data.payment_confirmed_at | date:'short' }}</span>
            </div>
          }
          @if (selected.data.payment_cancelled_at) {
            <div class="flex items-center justify-between text-xs">
              <span class="text-[#708381]">Payment Cancelled</span>
              <span class="text-red-400">{{ selected.data.payment_cancelled_at | date:'short' }}</span>
            </div>
          }
          @if (!selected.data.payment_confirmed_at && !selected.data.payment_method) {
            <p class="text-[#708381] text-xs">Awaiting payment</p>
          }
        </div>
      </div>

      <!-- Customer notes -->
      @if (selected.data.customer_notes) {
        <div class="rounded-xl bg-[#f8f2e6] border border-[#eadfca] px-4 py-3">
          <p class="text-[#849390] text-xs mb-1.5 uppercase tracking-wider font-medium">Customer Notes</p>
          <p class="text-[#526664] text-sm leading-relaxed">{{ selected.data.customer_notes }}</p>
        </div>
      }

      <!-- Provider notes -->
      <div class="space-y-2">
        <label class="text-[#5f6d6c] text-xs font-medium uppercase tracking-wider">Your Notes (optional)</label>
        <textarea [(ngModel)]="providerNote" rows="3"
                  placeholder="Note anything you want to record about this booking…"
                  class="w-full px-4 py-2.5 rounded-xl border border-[#eadfca] text-[#173634] text-sm focus:outline-none focus:border-[#0e7975]/40 transition placeholder-[#95a2a0] resize-none"
                  style="background-color:#fbf8f1"></textarea>
      </div>

      <!-- Action buttons -->
      <div class="space-y-2.5">
        @if (nextActions(selected.data.status).length) {
          <p class="text-[#849390] text-xs uppercase tracking-wider font-medium">Actions</p>
        }
        @for (action of nextActions(selected.data.status); track action.status) {
          <button (click)="changeStatus(selected!, action.status)"
                  [disabled]="updating()"
                  class="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl border text-sm font-semibold transition cursor-pointer disabled:opacity-50"
                  [ngClass]="action.cls">
            <lucide-icon [img]="action.icon" [size]="16"></lucide-icon>
            {{ action.label }}
          </button>
        }
        @if (selected.data.status === 'pending' || selected.data.status === 'accepted') {
          <button (click)="changeStatus(selected!, 'cancelled')"
                  [disabled]="updating()"
                  class="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl border border-red-500/20 bg-red-500/8 text-red-400 text-sm font-semibold transition cursor-pointer disabled:opacity-50 hover:bg-red-500/15">
            <lucide-icon [img]="XCircle" [size]="16"></lucide-icon>
            Cancel Booking
          </button>
        }
      </div>

      @if (actionError()) {
        <p class="text-red-400 text-sm">{{ actionError() }}</p>
      }
    </div>
  }
</app-drawer>

<div class="space-y-4">

  <!-- Header + filter -->
  <div class="flex flex-col sm:flex-row sm:items-center gap-3">
    <div class="flex-1 min-w-0">
      <h2 class="text-[#173634] font-semibold">My Bookings</h2>
      <p class="text-[#849390] text-xs mt-0.5">{{ filtered().length }} booking{{ filtered().length === 1 ? '' : 's' }}</p>
    </div>
    <div class="flex items-center gap-1.5 flex-wrap">
      @for (f of filterStates; track f.value) {
        <button (click)="activeFilter.set(f.value)"
                class="px-2.5 py-1.5 rounded-lg text-xs border transition cursor-pointer"
                [ngClass]="activeFilter() === f.value
                  ? 'border-[#0e7975]/40 bg-[#0e7975]/10 text-[#0e7975]'
                  : 'border-[#eadfca] text-[#708381] hover:bg-[#f8f2e6] hover:text-[#526664]'">
          {{ f.label }}
        </button>
      }
    </div>
  </div>

  @if (loading()) {
    <div class="flex items-center justify-center py-20">
      <div class="w-6 h-6 border-2 border-[#14F1C6]/30 border-t-[#14F1C6] rounded-full animate-spin"></div>
    </div>
  }

  @if (!loading() && filtered().length === 0) {
    <div class="rounded-2xl border border-[#eadfca] p-10 text-center" style="background-color:#ffffff">
      <div class="w-14 h-14 rounded-2xl bg-[#0e7975]/10 flex items-center justify-center mx-auto mb-4">
        <lucide-icon [img]="Calendar" [size]="24" class="text-[#0e7975]"></lucide-icon>
      </div>
      <p class="text-[#526664] font-medium mb-1">No bookings yet</p>
      <p class="text-[#849390] text-sm">Bookings from customers will appear here</p>
    </div>
  }

  @if (!loading() && filtered().length > 0) {
    <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
      @for (b of filtered(); track b.id) {
        <app-booking-card
          [booking]="b"
          mode="provider"
          [updating]="updating()"
          (cardClicked)="openDetail($event)"
          (statusChanged)="changeStatus($event.booking, $event.status)">
        </app-booking-card>
      }
    </div>
  }

</div>
  `,
})
export class ProviderBookingsComponent implements OnInit {
  private collectionService = inject(CollectionDataService);
  private userService = inject(UserService);
  private emailService = inject(EmailService);
  private settingsService = inject(CompanySettingsService);

  readonly Calendar = Calendar;
  readonly Clock = Clock;
  readonly DollarSign = DollarSign;
  readonly User = User;
  readonly ChevronDown = ChevronDown;
  readonly CheckCircle = CheckCircle;
  readonly CheckCircle2 = CheckCircle2;
  readonly XCircle = XCircle;
  readonly PlayCircle = PlayCircle;
  readonly Check = Check;
  readonly X = X;
  readonly MessageSquare = MessageSquare;
  readonly AlertCircle = AlertCircle;
  readonly CreditCard = CreditCard;

  loading = signal(true);
  updating = signal(false);
  actionError = signal('');
  activeFilter = signal<string>('all');
  bookings = signal<ICollectionData<BookingData>[]>([]);
  drawerOpen = false;
  selected: ICollectionData<BookingData> | null = null;
  providerNote = '';

  filterStates = [
    { value: 'all',         label: 'All'         },
    { value: 'pending',     label: 'Pending'     },
    { value: 'accepted',    label: 'Accepted'    },
    { value: 'in_progress', label: 'In Progress' },
    { value: 'completed',   label: 'Completed'   },
    { value: 'cancelled',   label: 'Cancelled'   },
  ];

  statusConfig: Record<string, { label: string; cls: string; banner: string; dot: string }> = {
    pending:     { label: 'Pending',     cls: 'bg-amber-500/15 text-amber-400 border-amber-500/20',          banner: 'bg-amber-500/10 border-amber-500/20 text-amber-400',          dot: 'bg-amber-400'  },
    accepted:    { label: 'Accepted',    cls: 'bg-[#3B82F6]/15 text-blue-400 border-blue-500/20',            banner: 'bg-[#3B82F6]/10 border-blue-500/20 text-blue-400',            dot: 'bg-blue-400'   },
    in_progress: { label: 'In Progress', cls: 'bg-[#7C5CFF]/15 text-purple-400 border-purple-500/20',        banner: 'bg-[#7C5CFF]/10 border-purple-500/20 text-purple-400',        dot: 'bg-purple-400' },
    completed:   { label: 'Completed',   cls: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/20',    banner: 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400',    dot: 'bg-emerald-400'},
    cancelled:   { label: 'Cancelled',   cls: 'bg-red-500/15 text-red-400 border-red-500/20',                banner: 'bg-red-500/10 border-red-500/20 text-red-400',                dot: 'bg-red-400'    },
  };

  filtered = () => {
    const f = this.activeFilter();
    const list = this.bookings();
    return f === 'all' ? list : list.filter(b => b.data.status === f);
  };

  ngOnInit() {
    this.load();
  }

  load() {
    const providerId = this.userService.getUser?.id;
    if (!providerId) { this.loading.set(false); return; }

    this.collectionService.list<BookingData>(CollectionNames.Bookings, {
      userRefId: providerId,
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
    this.providerNote = b.data.provider_notes ?? '';
    this.actionError.set('');
    this.drawerOpen = true;
  }

  closeDrawer() {
    this.drawerOpen = false;
    this.selected = null;
  }

  changeStatus(b: ICollectionData<BookingData>, status: BookingStatus) {
    this.updating.set(true);
    this.actionError.set('');

    const updated: ICollectionData<BookingData> = {
      ...b,
      data: {
        ...b.data,
        status,
        provider_notes: this.selected?.id === b.id ? this.providerNote : b.data.provider_notes,
      },
    };

    this.collectionService.updateData(updated).subscribe({
      next: (saved) => {
        this.bookings.update(list =>
          list.map(x => x.id === saved.id ? saved as ICollectionData<BookingData> : x)
        );
        if (this.selected?.id === saved.id) {
          this.selected = saved as ICollectionData<BookingData>;
        }
        this.updating.set(false);

        // Send status change notifications (non-blocking)
        this.sendStatusChangeNotifications(saved as ICollectionData<BookingData>, status);

        if (status === 'completed' || status === 'cancelled') {
          this.closeDrawer();
        }
      },
      error: () => {
        this.actionError.set('Failed to update status. Please try again.');
        this.updating.set(false);
      },
    });
  }

  private sendStatusChangeNotifications(booking: ICollectionData<BookingData>, newStatus: BookingStatus) {
    const settings = this.settingsService.settings();

    if (!settings.notifyOnStatusChange) return;

    const emails: Observable<any>[] = [];

    // 1. Send notification to admin
    if (settings.adminEmail) {
      emails.push(this.emailService.sendBookingStatusUpdateToAdmin(booking, newStatus));
    }

    // 2. Send notification to customer
    if (booking.data.customer_id) {
      this.userService.getUserById(booking.data.customer_id).subscribe({
        next: (customer) => {
          if (customer?.email) {
            this.emailService.sendBookingStatusUpdateToCustomer(booking, newStatus, customer.email).subscribe({
              next: () => console.log('Customer status notification sent'),
              error: (err) => console.error('Failed to send customer notification:', err),
            });
          }
        },
        error: (err) => console.error('Failed to fetch customer:', err),
      });
    }

    // 3. Send notification to provider
    const provider = this.userService.getUser;
    if (provider?.email) {
      emails.push(this.emailService.sendBookingStatusUpdateToProvider(booking, newStatus, provider.email));
    }

    // Send parallel emails
    if (emails.length > 0) {
      forkJoin(emails).subscribe({
        next: () => console.log('Status change notifications sent'),
        error: (err) => console.error('Failed to send some notifications:', err),
      });
    }
  }

  nextActions(status: BookingStatus): { status: BookingStatus; label: string; icon: any; cls: string }[] {
    if (status === 'pending') {
      return [{ status: 'accepted', label: 'Accept Booking', icon: CheckCircle, cls: 'border-emerald-500/30 bg-emerald-500/8 text-emerald-400 hover:bg-emerald-500/15' }];
    }
    if (status === 'accepted') {
      return [{ status: 'in_progress', label: 'Mark as In Progress', icon: PlayCircle, cls: 'border-[#7C5CFF]/30 bg-[#7C5CFF]/8 text-purple-400 hover:bg-[#7C5CFF]/15' }];
    }
    if (status === 'in_progress') {
      return [{ status: 'completed', label: 'Mark as Completed', icon: Check, cls: 'border-emerald-500/30 bg-emerald-500/15 text-emerald-400 hover:bg-emerald-500/20' }];
    }
    return [];
  }

  initials(name?: string): string {
    if (!name) return '?';
    return name.split(' ').map(w => w[0]).slice(0, 2).join('').toUpperCase();
  }
}
