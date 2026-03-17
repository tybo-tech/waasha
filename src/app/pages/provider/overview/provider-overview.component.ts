import { Component, inject, signal, computed, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import {
  LucideAngularModule,
  Calendar, Briefcase, DollarSign, Star,
  TrendingUp, TrendingDown, CheckCircle, XCircle, ChevronRight,
} from 'lucide-angular';
import { CollectionDataService } from '../../../../services/collection.data.service';
import { UserService } from '../../../../services/user.service';
import { CollectionNames, ICollectionData } from '../../../../models/ICollection';
import { BookingData } from '../../../../models/booking.model';
import { ServiceData } from '../../../../models/service.model';

@Component({
  selector: 'app-provider-overview',
  standalone: true,
  imports: [CommonModule, RouterLink, LucideAngularModule],
  template: `
    <!-- Stats -->
    <div class="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-6">
      @for (s of stats(); track s.label) {
        <div class="rounded-2xl p-4 sm:p-5 border border-white/5 flex flex-col gap-3" style="background-color:#121821">
          <div class="flex items-start justify-between">
            <div>
              <p class="text-white/40 text-xs mb-1">{{ s.label }}</p>
              @if (loading()) {
                <div class="h-7 w-16 rounded-lg bg-white/5 animate-pulse mt-1"></div>
              } @else {
                <p class="text-white font-bold text-2xl leading-tight" style="font-family:'Sora',sans-serif">{{ s.value }}</p>
              }
            </div>
            <div class="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                 [style.background]="s.bg">
              <lucide-icon [img]="s.icon" [size]="18" [style.color]="s.color"></lucide-icon>
            </div>
          </div>
          <p class="text-xs flex items-center gap-1 text-white/30">{{ s.sub }}</p>
        </div>
      }
    </div>

    <div class="grid lg:grid-cols-2 gap-4 sm:gap-6">

      <!-- Upcoming Appointments -->
      <div class="rounded-2xl border border-white/5 overflow-hidden" style="background-color:#121821">
        <div class="flex items-center justify-between px-5 py-4 border-b border-white/5">
          <h2 class="text-white/80 font-semibold text-sm">Upcoming Appointments</h2>
          <a routerLink="/provider/bookings"
             class="text-[#14F1C6] text-xs font-medium hover:text-teal-300 transition">View all</a>
        </div>

        @if (loading()) {
          <div class="flex items-center justify-center py-10">
            <div class="w-5 h-5 border-2 border-[#14F1C6]/30 border-t-[#14F1C6] rounded-full animate-spin"></div>
          </div>
        } @else if (upcomingBookings().length === 0) {
          <div class="px-5 py-8 text-center">
            <lucide-icon [img]="Calendar" [size]="28" class="text-white/10 mx-auto mb-2"></lucide-icon>
            <p class="text-white/30 text-sm">No upcoming appointments</p>
          </div>
        } @else {
          <div class="divide-y divide-white/4">
            @for (b of upcomingBookings(); track b.id) {
              <div class="flex items-center gap-3 px-5 py-3.5">
                <div class="w-9 h-9 rounded-full bg-gradient-to-br from-[#14F1C6] to-[#3B82F6] flex items-center justify-center text-xs font-bold text-white flex-shrink-0">
                  {{ initials(b.data.customer_name) }}
                </div>
                <div class="flex-1 min-w-0">
                  <p class="text-white/80 text-sm font-medium truncate">{{ b.data.customer_name || 'Customer #' + b.data.customer_id }}</p>
                  <p class="text-white/30 text-xs truncate">{{ b.data.service_title || 'Service' }}</p>
                </div>
                <div class="text-right flex-shrink-0">
                  <p class="text-white/60 text-xs font-medium">{{ b.data.booking_date }}</p>
                  <p class="text-white/30 text-xs">{{ b.data.booking_time }}</p>
                </div>
                <span class="text-xs px-2 py-0.5 rounded-full border font-medium flex-shrink-0"
                      [ngClass]="statusConfig[b.data.status]?.cls">
                  {{ statusConfig[b.data.status]?.label }}
                </span>
              </div>
            }
          </div>
        }

        <div class="px-5 py-3 border-t border-white/5">
          <a routerLink="/provider/bookings"
             class="text-[#14F1C6] text-xs font-medium hover:text-teal-300 transition flex items-center gap-1">
            View all bookings <lucide-icon [img]="ChevronRight" [size]="12"></lucide-icon>
          </a>
        </div>
      </div>

      <!-- Pending Actions -->
      <div class="rounded-2xl border border-white/5 overflow-hidden" style="background-color:#121821">
        <div class="flex items-center justify-between px-5 py-4 border-b border-white/5">
          <h2 class="text-white/80 font-semibold text-sm">Require Action</h2>
          @if (!loading()) {
            <span class="text-xs text-white/30 bg-white/5 px-2 py-0.5 rounded-full">
              {{ pendingBookings().length }} pending
            </span>
          }
        </div>

        @if (loading()) {
          <div class="flex items-center justify-center py-10">
            <div class="w-5 h-5 border-2 border-[#14F1C6]/30 border-t-[#14F1C6] rounded-full animate-spin"></div>
          </div>
        } @else if (pendingBookings().length === 0) {
          <div class="px-5 py-8 text-center">
            <lucide-icon [img]="CheckCircle" [size]="28" class="text-emerald-500/30 mx-auto mb-2"></lucide-icon>
            <p class="text-white/30 text-sm">All caught up — no pending actions</p>
          </div>
        } @else {
          <div class="divide-y divide-white/4">
            @for (b of pendingBookings(); track b.id) {
              <div class="flex items-center gap-3 px-5 py-3.5">
                <div class="w-9 h-9 rounded-full bg-gradient-to-br from-amber-500 to-orange-500 flex items-center justify-center text-xs font-bold text-white flex-shrink-0">
                  {{ initials(b.data.customer_name) }}
                </div>
                <div class="flex-1 min-w-0">
                  <p class="text-white/80 text-sm font-medium truncate">{{ b.data.service_title || 'Service' }}</p>
                  <p class="text-white/30 text-xs">{{ b.data.customer_name || 'Customer' }} · {{ b.data.booking_date }}</p>
                </div>
                <span class="text-xs px-2 py-0.5 rounded-full border border-amber-500/20 bg-amber-500/10 text-amber-400 font-medium flex-shrink-0">
                  Pending
                </span>
              </div>
            }
          </div>
        }

        <div class="px-5 py-3 border-t border-white/5">
          <a routerLink="/provider/bookings"
             class="text-[#14F1C6] text-xs font-medium hover:text-teal-300 transition flex items-center gap-1">
            Manage bookings <lucide-icon [img]="ChevronRight" [size]="12"></lucide-icon>
          </a>
        </div>
      </div>

    </div>

    <!-- Revenue bar chart -->
    @if (!loading() && monthlyRevenue().length > 0) {
      <div class="mt-4 rounded-2xl border border-white/5 p-5" style="background-color:#121821">
        <h2 class="text-white/80 font-semibold text-sm mb-5">
          Monthly Revenue
          <span class="ml-1.5 text-white/30 font-normal text-xs">(completed bookings)</span>
        </h2>
        <div class="flex items-end gap-2 h-28">
          @for (m of monthlyRevenue(); track m.month) {
            <div class="flex-1 flex flex-col items-center gap-1 min-w-0">
              <span class="text-white/40 text-[10px] truncate w-full text-center">
                @if (m.value > 0) { R{{ (m.value / 1000).toFixed(1) }}k }
              </span>
              <div class="w-full rounded-t-lg transition-all"
                   [style.height]="((m.value / maxMonthRevenue()) * 72 + 4) + 'px'"
                   [style.background]="m.isCurrent ? 'linear-gradient(to top,#14F1C6,#3B82F6)' : 'rgba(255,255,255,0.07)'">
              </div>
              <span class="text-white/30 text-[10px]">{{ m.month }}</span>
            </div>
          }
        </div>
      </div>
    }
  `,
})
export class ProviderOverviewComponent implements OnInit {
  private collectionService = inject(CollectionDataService);
  private userService = inject(UserService);

  readonly Calendar = Calendar;
  readonly Briefcase = Briefcase;
  readonly DollarSign = DollarSign;
  readonly Star = Star;
  readonly TrendingUp = TrendingUp;
  readonly TrendingDown = TrendingDown;
  readonly CheckCircle = CheckCircle;
  readonly XCircle = XCircle;
  readonly ChevronRight = ChevronRight;

  loading = signal(true);
  bookings = signal<ICollectionData<BookingData>[]>([]);
  services = signal<ICollectionData<ServiceData>[]>([]);

  statusConfig: Record<string, { label: string; cls: string }> = {
    pending:     { label: 'Pending',     cls: 'bg-amber-500/15 text-amber-400 border-amber-500/20'       },
    accepted:    { label: 'Accepted',    cls: 'bg-[#3B82F6]/15 text-blue-400 border-blue-500/20'         },
    in_progress: { label: 'In Progress', cls: 'bg-[#7C5CFF]/15 text-purple-400 border-purple-500/20'     },
    completed:   { label: 'Completed',   cls: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/20' },
    cancelled:   { label: 'Cancelled',   cls: 'bg-red-500/15 text-red-400 border-red-500/20'             },
  };

  // ── Computed values ───────────────────────────────────────────────────────

  upcomingBookings = computed(() =>
    this.bookings()
      .filter(b => b.data.status === 'accepted' || b.data.status === 'in_progress')
      .slice(0, 5)
  );

  pendingBookings = computed(() =>
    this.bookings().filter(b => b.data.status === 'pending').slice(0, 5)
  );

  activeServicesCount = computed(() =>
    this.services().filter(s => s.data.is_active !== false).length
  );

  thisMonthRevenue = computed(() => {
    const now = new Date();
    const prefix = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
    return this.bookings()
      .filter(b => b.data.status === 'completed' && b.data.booking_date?.startsWith(prefix))
      .reduce((sum, b) => sum + (b.data.total_price ?? 0), 0);
  });

  allTimeRevenue = computed(() =>
    this.bookings()
      .filter(b => b.data.status === 'completed')
      .reduce((sum, b) => sum + (b.data.total_price ?? 0), 0)
  );

  stats = computed(() => [
    {
      label: 'Upcoming',
      value: String(this.upcomingBookings().length + this.pendingBookings().length),
      sub:   'pending + accepted',
      icon: Calendar, color: '#3B82F6', bg: 'rgba(59,130,246,0.1)',
    },
    {
      label: 'Active Services',
      value: String(this.activeServicesCount()),
      sub:   `of ${this.services().length} total`,
      icon: Briefcase, color: '#14F1C6', bg: 'rgba(20,241,198,0.1)',
    },
    {
      label: 'This Month',
      value: `R ${this.thisMonthRevenue().toLocaleString()}`,
      sub:   'completed bookings',
      icon: DollarSign, color: '#22C55E', bg: 'rgba(34,197,94,0.1)',
    },
    {
      label: 'All Time',
      value: `R ${this.allTimeRevenue().toLocaleString()}`,
      sub:   'total earned',
      icon: Star, color: '#F59E0B', bg: 'rgba(245,158,11,0.1)',
    },
  ]);

  monthlyRevenue = computed(() => {
    const now = new Date();
    const months: { month: string; label: string; value: number; isCurrent: boolean }[] = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      const label = d.toLocaleString('default', { month: 'short' });
      const value = this.bookings()
        .filter(b => b.data.status === 'completed' && b.data.booking_date?.startsWith(key))
        .reduce((sum, b) => sum + (b.data.total_price ?? 0), 0);
      months.push({ month: label, label: key, value, isCurrent: i === 0 });
    }
    return months;
  });

  maxMonthRevenue = computed(() =>
    Math.max(1, ...this.monthlyRevenue().map(m => m.value))
  );

  // ─────────────────────────────────────────────────────────────────────────

  ngOnInit() {
    const providerId = this.userService.getUser?.id;
    if (!providerId) { this.loading.set(false); return; }

    let done = 0;
    const check = () => { if (++done === 2) this.loading.set(false); };

    this.collectionService.list<BookingData>(CollectionNames.Bookings, {
      userRefId: providerId,
      sortBy: 'id',
      sortOrder: 'DESC',
    }).subscribe({ next: data => { this.bookings.set(data as ICollectionData<BookingData>[]); check(); }, error: check });

    this.collectionService.list<ServiceData>(CollectionNames.Services, {
      ownerUserId: providerId,
    }).subscribe({ next: data => { this.services.set(data as ICollectionData<ServiceData>[]); check(); }, error: check });
  }

  initials(name?: string): string {
    return (name || '?').split(' ').map(w => w[0]).slice(0, 2).join('').toUpperCase();
  }
}
