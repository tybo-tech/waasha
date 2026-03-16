import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LucideAngularModule, Calendar, TrendingUp, TrendingDown, Eye, X } from 'lucide-angular';
import { CollectionDataService } from '../../../../services/collection.data.service';
import { CollectionNames, ICollectionData } from '../../../../models/ICollection';
import { BookingData } from '../../../../models/booking.model';
import { DrawerComponent } from '../../../../shared/components/drawer/drawer.component';

@Component({
  selector: 'app-admin-bookings',
  standalone: true,
  imports: [CommonModule, LucideAngularModule, DrawerComponent],
  template: `
<!-- Detail Drawer -->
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
          <span class="text-white/40 text-xs">Booking ID</span>
          <span class="text-white/80 text-sm font-mono">#{{ selected.id }}</span>
        </div>
        <div class="flex items-center justify-between px-4 py-3">
          <span class="text-white/40 text-xs">Service</span>
          <span class="text-white/80 text-sm font-medium">{{ selected.data.service_title ?? 'â€”' }}</span>
        </div>
        <div class="flex items-center justify-between px-4 py-3">
          <span class="text-white/40 text-xs">Customer</span>
          <span class="text-white/80 text-sm font-medium">{{ selected.data.customer_name ?? '#' + selected.data.customer_id }}</span>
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
          <span class="text-white/40 text-xs">Total Price</span>
          <span class="text-[#3B82F6] font-bold text-base">R {{ selected.data.total_price | number:'1.0-0' }}</span>
        </div>
      </div>

      @if (selected.data.customer_notes) {
        <div class="rounded-xl bg-white/3 border border-white/5 px-4 py-3">
          <p class="text-white/30 text-xs mb-1.5 uppercase tracking-wider font-medium">Customer Notes</p>
          <p class="text-white/60 text-sm leading-relaxed">{{ selected.data.customer_notes }}</p>
        </div>
      }
    </div>
  }
</app-drawer>

<div class="rounded-2xl border border-white/5 overflow-hidden" style="background-color:#121821">
  <div class="flex flex-col sm:flex-row sm:items-center gap-3 px-5 py-4 border-b border-white/5">
    <h2 class="text-white/80 font-semibold text-sm flex-1">
      All Bookings
      @if (filtered.length > 0) {
        <span class="ml-2 text-white/30 font-normal text-xs">({{ filtered.length }})</span>
      }
    </h2>
    <div class="flex items-center gap-2 flex-wrap">
      @for (st of filterStates; track st.value) {
        <button (click)="activeFilter = st.value"
                class="px-2.5 py-1 rounded-lg text-xs border transition cursor-pointer"
                [ngClass]="activeFilter === st.value
                  ? 'border-[#3B82F6]/40 bg-[#3B82F6]/10 text-[#3B82F6]'
                  : 'border-white/8 text-white/40 hover:bg-white/5 hover:text-white/60'">
          {{ st.label }}
        </button>
      }
    </div>
  </div>

  @if (loading()) {
    <div class="flex items-center justify-center py-16">
      <div class="w-6 h-6 border-2 border-[#3B82F6]/30 border-t-[#3B82F6] rounded-full animate-spin"></div>
    </div>
  }

  @if (!loading() && filtered.length === 0) {
    <div class="px-5 py-12 text-center">
      <div class="w-12 h-12 rounded-2xl bg-[#3B82F6]/10 flex items-center justify-center mx-auto mb-3">
        <lucide-icon [img]="Calendar" [size]="20" class="text-[#3B82F6]"></lucide-icon>
      </div>
      <p class="text-white/50 text-sm">No bookings found</p>
    </div>
  }

  @if (!loading() && filtered.length > 0) {
    <!-- Mobile cards -->
    <div class="sm:hidden divide-y divide-white/4">
      @for (b of filtered; track b.id) {
        <div class="px-4 py-4 cursor-pointer hover:bg-white/2 transition" (click)="openDetail(b)">
          <div class="flex items-start justify-between mb-1">
            <p class="text-white/80 text-sm font-medium">{{ b.data.service_title ?? 'Service #' + b.data.service_id }}</p>
            <span class="text-xs px-2 py-0.5 rounded-full border font-medium ml-2 flex-shrink-0"
                  [ngClass]="statusConfig[b.data.status]?.cls">
              {{ statusConfig[b.data.status]?.label }}
            </span>
          </div>
          <p class="text-white/40 text-xs">{{ b.data.customer_name ?? '#' + b.data.customer_id }} â†’ {{ b.data.provider_name ?? '#' + b.data.provider_id }}</p>
          <div class="flex items-center justify-between mt-2">
            <p class="text-white/25 text-xs">{{ b.data.booking_date }}, {{ b.data.booking_time }}</p>
            <p class="text-white/60 text-sm font-semibold">R {{ b.data.total_price | number:'1.0-0' }}</p>
          </div>
        </div>
      }
    </div>

    <!-- Desktop table -->
    <div class="hidden sm:block overflow-x-auto">
      <table class="w-full text-sm">
        <thead>
          <tr class="border-b border-white/5">
            <th class="text-left text-white/30 text-xs font-medium px-5 py-3">ID</th>
            <th class="text-left text-white/30 text-xs font-medium px-4 py-3">Service</th>
            <th class="text-left text-white/30 text-xs font-medium px-4 py-3">Customer</th>
            <th class="text-left text-white/30 text-xs font-medium px-4 py-3">Date</th>
            <th class="text-left text-white/30 text-xs font-medium px-4 py-3">Status</th>
            <th class="text-right text-white/30 text-xs font-medium px-5 py-3">Amount</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-white/4">
          @for (b of filtered; track b.id) {
            <tr class="hover:bg-white/2 transition cursor-pointer" (click)="openDetail(b)">
              <td class="px-5 py-3.5 text-white/40 text-xs font-mono">#{{ b.id }}</td>
              <td class="px-4 py-3.5">
                <p class="text-white/80 font-medium text-sm">{{ b.data.service_title ?? 'â€”' }}</p>
                <p class="text-white/30 text-xs">{{ b.data.provider_name ?? 'Provider #' + b.data.provider_id }}</p>
              </td>
              <td class="px-4 py-3.5 text-white/60 text-sm">{{ b.data.customer_name ?? '#' + b.data.customer_id }}</td>
              <td class="px-4 py-3.5 text-white/40 text-xs">{{ b.data.booking_date }}, {{ b.data.booking_time }}</td>
              <td class="px-4 py-3.5">
                <span class="text-xs px-2 py-0.5 rounded-full border font-medium"
                      [ngClass]="statusConfig[b.data.status]?.cls">
                  {{ statusConfig[b.data.status]?.label }}
                </span>
              </td>
              <td class="px-5 py-3.5 text-right text-white/70 font-semibold text-sm">R {{ b.data.total_price | number:'1.0-0' }}</td>
            </tr>
          }
        </tbody>
      </table>
    </div>
  }
</div>
  `,
})
export class AdminBookingsComponent implements OnInit {
  private collectionService = inject(CollectionDataService);

  readonly Calendar = Calendar;
  readonly TrendingUp = TrendingUp;
  readonly TrendingDown = TrendingDown;
  readonly Eye = Eye;
  readonly X = X;

  loading = signal(true);
  activeFilter = 'all';
  bookings: ICollectionData<BookingData>[] = [];
  drawerOpen = false;
  selected: ICollectionData<BookingData> | null = null;

  filterStates = [
    { value: 'all',        label: 'All'         },
    { value: 'pending',    label: 'Pending'     },
    { value: 'accepted',   label: 'Accepted'    },
    { value: 'in_progress',label: 'In Progress' },
    { value: 'completed',  label: 'Completed'   },
    { value: 'cancelled',  label: 'Cancelled'   },
  ];

  statusConfig: Record<string, { label: string; cls: string; banner: string; dot: string }> = {
    pending:     { label: 'Pending',     cls: 'bg-amber-500/15 text-amber-400 border-amber-500/20',       banner: 'bg-amber-500/10 border-amber-500/20 text-amber-400',       dot: 'bg-amber-400'  },
    accepted:    { label: 'Accepted',    cls: 'bg-[#3B82F6]/15 text-blue-400 border-blue-500/20',         banner: 'bg-[#3B82F6]/10 border-blue-500/20 text-blue-400',         dot: 'bg-blue-400'   },
    in_progress: { label: 'In Progress', cls: 'bg-[#7C5CFF]/15 text-purple-400 border-purple-500/20',     banner: 'bg-[#7C5CFF]/10 border-purple-500/20 text-purple-400',     dot: 'bg-purple-400' },
    completed:   { label: 'Completed',   cls: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/20', banner: 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400', dot: 'bg-emerald-400'},
    cancelled:   { label: 'Cancelled',   cls: 'bg-red-500/15 text-red-400 border-red-500/20',             banner: 'bg-red-500/10 border-red-500/20 text-red-400',             dot: 'bg-red-400'    },
  };

  get filtered(): ICollectionData<BookingData>[] {
    if (this.activeFilter === 'all') return this.bookings;
    return this.bookings.filter(b => b.data.status === this.activeFilter);
  }

  ngOnInit() {
    this.collectionService.getDataByCollectionId(CollectionNames.Bookings).subscribe({
      next: (data) => {
        this.bookings = [...data as ICollectionData<BookingData>[]].sort((a, b) => b.id - a.id);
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
}
