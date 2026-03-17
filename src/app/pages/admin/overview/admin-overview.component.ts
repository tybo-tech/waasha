import { Component, inject, signal, computed, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import {
  LucideAngularModule,
  Users, Building2, Calendar, DollarSign,
  TrendingUp, TrendingDown, CheckCircle, XCircle, ChevronRight,
} from 'lucide-angular';
import { CollectionDataService } from '../../../../services/collection.data.service';
import { UserService } from '../../../../services/user.service';
import { CollectionNames, ICollectionData } from '../../../../models/ICollection';
import { BookingData } from '../../../../models/booking.model';
import { User } from '../../../../models/User';

@Component({
  selector: 'app-admin-overview',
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
          <p class="text-xs flex items-center gap-1" [ngClass]="s.up ? 'text-emerald-400' : 'text-white/30'">
            <lucide-icon [img]="s.up ? TrendingUp : TrendingDown" [size]="11"></lucide-icon>
            {{ s.sub }}
          </p>
        </div>
      }
    </div>

    <div class="grid lg:grid-cols-2 gap-4 sm:gap-6">

      <!-- Provider Verification Queue -->
      <div class="rounded-2xl border border-white/5 overflow-hidden" style="background-color:#121821">
        <div class="flex items-center justify-between px-5 py-4 border-b border-white/5">
          <h2 class="text-white/80 font-semibold text-sm">Pending Verification</h2>
          @if (!loading()) {
            <span class="text-xs text-white/30 bg-white/5 px-2 py-0.5 rounded-full">{{ pendingProviders().length }} pending</span>
          }
        </div>

        @if (loading()) {
          <div class="flex items-center justify-center py-10">
            <div class="w-5 h-5 border-2 border-[#3B82F6]/30 border-t-[#3B82F6] rounded-full animate-spin"></div>
          </div>
        } @else if (pendingProviders().length === 0) {
          <div class="px-5 py-8 text-center">
            <lucide-icon [img]="CheckCircle" [size]="28" class="text-emerald-500/30 mx-auto mb-2"></lucide-icon>
            <p class="text-white/30 text-sm">All providers reviewed</p>
          </div>
        } @else {
          <div class="divide-y divide-white/4">
            @for (p of pendingProviders(); track p.id) {
              <div class="flex items-center gap-3 px-5 py-3.5">
                <div class="w-9 h-9 rounded-xl bg-gradient-to-br flex items-center justify-center text-xs font-bold text-white flex-shrink-0"
                     [ngClass]="avatarGradient(p.id)">{{ initials(p.name) }}</div>
                <div class="flex-1 min-w-0">
                  <p class="text-white/80 text-sm font-medium truncate">{{ p.name }}</p>
                  <p class="text-white/30 text-xs">{{ p.email }} · Applied {{ p.created_at | date:'d MMM' }}</p>
                </div>
                <div class="flex items-center gap-1.5 flex-shrink-0">
                  <button (click)="approveProvider(p)"
                          class="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20 transition cursor-pointer" title="Approve">
                    <lucide-icon [img]="CheckCircle" [size]="14"></lucide-icon>
                  </button>
                  <button (click)="rejectProvider(p)"
                          class="p-1.5 rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500/20 transition cursor-pointer" title="Reject">
                    <lucide-icon [img]="XCircle" [size]="14"></lucide-icon>
                  </button>
                </div>
              </div>
            }
          </div>
        }

        <div class="px-5 py-3 border-t border-white/5">
          <a routerLink="/admin/providers" class="text-[#3B82F6] text-xs font-medium hover:text-blue-300 transition flex items-center gap-1 cursor-pointer">
            View all providers <lucide-icon [img]="ChevronRight" [size]="12"></lucide-icon>
          </a>
        </div>
      </div>

      <!-- Recent Bookings -->
      <div class="rounded-2xl border border-white/5 overflow-hidden" style="background-color:#121821">
        <div class="flex items-center justify-between px-5 py-4 border-b border-white/5">
          <h2 class="text-white/80 font-semibold text-sm">Recent Bookings</h2>
          <a routerLink="/admin/bookings" class="text-[#3B82F6] text-xs font-medium hover:text-blue-300 transition cursor-pointer">View all</a>
        </div>

        @if (loading()) {
          <div class="flex items-center justify-center py-10">
            <div class="w-5 h-5 border-2 border-[#3B82F6]/30 border-t-[#3B82F6] rounded-full animate-spin"></div>
          </div>
        } @else if (recentBookings().length === 0) {
          <div class="px-5 py-8 text-center">
            <lucide-icon [img]="Calendar" [size]="28" class="text-white/10 mx-auto mb-2"></lucide-icon>
            <p class="text-white/30 text-sm">No bookings yet</p>
          </div>
        } @else {
          <div class="divide-y divide-white/4">
            @for (b of recentBookings(); track b.id) {
              <div class="flex items-center gap-3 px-5 py-3">
                <div class="flex-1 min-w-0">
                  <p class="text-white/80 text-sm font-medium truncate">{{ b.data.service_title || 'Service' }}</p>
                  <p class="text-white/30 text-xs truncate">
                    {{ b.data.customer_name || 'Customer' }} · {{ b.data.provider_name || 'Provider' }}
                  </p>
                </div>
                <div class="flex flex-col items-end gap-1 flex-shrink-0">
                  <span class="text-xs px-2 py-0.5 rounded-full border font-medium"
                        [ngClass]="statusConfig[b.data.status]?.cls">
                    {{ statusConfig[b.data.status]?.label }}
                  </span>
                  <span class="text-white/30 text-xs">R {{ b.data.total_price | number:'1.0-0' }}</span>
                </div>
              </div>
            }
          </div>
        }
      </div>

    </div>
  `,
})
export class AdminOverviewComponent implements OnInit {
  private collectionService = inject(CollectionDataService);
  private userService = inject(UserService);

  readonly TrendingUp = TrendingUp;
  readonly TrendingDown = TrendingDown;
  readonly CheckCircle = CheckCircle;
  readonly XCircle = XCircle;
  readonly ChevronRight = ChevronRight;
  readonly Calendar = Calendar;

  loading = signal(true);
  users = signal<User[]>([]);
  bookings = signal<ICollectionData<BookingData>[]>([]);

  statusConfig: Record<string, { label: string; cls: string }> = {
    pending:     { label: 'Pending',     cls: 'bg-amber-500/15 text-amber-400 border-amber-500/20'       },
    accepted:    { label: 'Accepted',    cls: 'bg-[#3B82F6]/15 text-blue-400 border-blue-500/20'         },
    in_progress: { label: 'In Progress', cls: 'bg-[#7C5CFF]/15 text-purple-400 border-purple-500/20'     },
    completed:   { label: 'Completed',   cls: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/20' },
    cancelled:   { label: 'Cancelled',   cls: 'bg-red-500/15 text-red-400 border-red-500/20'             },
  };

  private avatarGradients = [
    'from-[#3B82F6] to-[#7C5CFF]',
    'from-[#14F1C6] to-[#3B82F6]',
    'from-[#7C5CFF] to-[#EC4899]',
    'from-[#22C55E] to-[#14F1C6]',
    'from-[#F59E0B] to-[#EF4444]',
    'from-[#EC4899] to-[#7C5CFF]',
  ];

  // ── Derived data ──────────────────────────────────────────────────────────

  pendingProviders = computed(() =>
    this.users().filter(u => u.role === 'service_provider' && u.statusId === 3).slice(0, 5)
  );

  activeProvidersCount = computed(() =>
    this.users().filter(u => u.role === 'service_provider' && u.statusId === 1).length
  );

  thisMonthBookings = computed(() => {
    const now = new Date();
    const prefix = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
    return this.bookings().filter(b => b.data.booking_date?.startsWith(prefix));
  });

  thisMonthRevenue = computed(() =>
    this.thisMonthBookings()
      .filter(b => b.data.status === 'completed')
      .reduce((sum, b) => sum + (b.data.total_price ?? 0), 0)
  );

  recentBookings = computed(() => this.bookings().slice(0, 5));

  stats = computed(() => [
    {
      label: 'Total Users',
      value: this.users().length.toLocaleString(),
      sub:   `${this.users().filter(u => u.role === 'client').length} clients`,
      up: true, icon: Users, color: '#3B82F6', bg: 'rgba(59,130,246,0.1)',
    },
    {
      label: 'Active Providers',
      value: this.activeProvidersCount().toLocaleString(),
      sub:   `${this.pendingProviders().length} pending review`,
      up: true, icon: Building2, color: '#14F1C6', bg: 'rgba(20,241,198,0.1)',
    },
    {
      label: 'Monthly Bookings',
      value: this.thisMonthBookings().length.toLocaleString(),
      sub:   `${this.bookings().length} all time`,
      up: true, icon: Calendar, color: '#7C5CFF', bg: 'rgba(124,92,255,0.1)',
    },
    {
      label: 'Monthly Revenue',
      value: `R ${this.thisMonthRevenue().toLocaleString()}`,
      sub:   'from completed bookings',
      up: true, icon: DollarSign, color: '#22C55E', bg: 'rgba(34,197,94,0.1)',
    },
  ]);

  // ─────────────────────────────────────────────────────────────────────────

  ngOnInit() {
    let done = 0;
    const check = () => { if (++done === 2) this.loading.set(false); };

    this.userService.users().subscribe({
      next: (users) => { this.users.set(users ?? []); check(); },
      error: check,
    });

    this.collectionService.getDataByCollectionId(CollectionNames.Bookings).subscribe({
      next: (data) => {
        this.bookings.set([...data as ICollectionData<BookingData>[]].sort((a, b) => b.id - a.id));
        check();
      },
      error: check,
    });
  }

  approveProvider(p: User) {
    const now = new Date().toISOString();
    this.userService.updateStatus(p.id, 1, { is_verified: 1, verified_at: now }).subscribe({
      next: () => this.users.update(list =>
        list.map(u => u.id === p.id ? { ...u, statusId: 1, is_verified: 1, verified_at: now } : u)
      ),
    });
  }

  rejectProvider(p: User) {
    this.userService.updateStatus(p.id, 4, { is_verified: 0 }).subscribe({
      next: () => this.users.update(list =>
        list.map(u => u.id === p.id ? { ...u, statusId: 4, is_verified: 0 } : u)
      ),
    });
  }

  initials(name: string): string {
    return (name || '?').split(' ').map(w => w[0]).slice(0, 2).join('').toUpperCase();
  }

  avatarGradient(id: number): string {
    return this.avatarGradients[id % this.avatarGradients.length];
  }
}
