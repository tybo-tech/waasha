import { Component, inject, signal, computed, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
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
import { ProviderWorkspaceService } from '../provider-workspace.service';

@Component({
  selector: 'app-provider-overview',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, LucideAngularModule],
  template: `
    @if (isTrainingCenter()) {
      <div class="rounded-2xl border border-[#0e7975]/30 p-5 sm:p-6 mb-6"
           style="background:#0e7975">
        <div class="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-5">
          <div class="max-w-3xl">
            <p class="text-[#c9980a] text-xs font-semibold tracking-widest uppercase mb-2">Training Center Console</p>
            <h2 class="text-white text-2xl font-bold" style="font-family:'Sora',sans-serif">Manage Stores and Learner Placement</h2>
            <p class="text-white/85 text-sm mt-2 leading-relaxed">
              Create stores (salon, barber, beauty studio), then assign learners either as independent providers or into a specific store team.
              Store operations run on the Team model while academy onboarding remains under Academy model.
            </p>
          </div>

          <div class="grid grid-cols-2 gap-3 min-w-full sm:min-w-[360px] lg:min-w-[420px]">
            <div class="rounded-2xl border border-white/25 bg-white/10 p-4">
              <p class="text-white/70 text-[11px] uppercase tracking-widest mb-1">Stores Created</p>
              <p class="text-white font-semibold text-lg">{{ stores().length }}</p>
            </div>
            <div class="rounded-2xl border border-white/25 bg-white/10 p-4">
              <p class="text-white/70 text-[11px] uppercase tracking-widest mb-1">Learners Assigned</p>
              <p class="text-white font-semibold text-lg">{{ learnerAssignments().length }}</p>
            </div>
            <div class="rounded-2xl border border-white/25 bg-white/10 p-4">
              <p class="text-white/70 text-[11px] uppercase tracking-widest mb-1">Academy Plan</p>
              <p class="text-white font-semibold text-sm">20% commission</p>
            </div>
            <div class="rounded-2xl border border-white/25 bg-white/10 p-4">
              <p class="text-white/70 text-[11px] uppercase tracking-widest mb-1">Store Plan</p>
              <p class="text-white font-semibold text-sm">Team model 23%</p>
            </div>
          </div>
        </div>

        <div class="grid lg:grid-cols-2 gap-4 mt-6">
          <div class="rounded-2xl border border-[#eadfca] p-4" style="background-color:#ffffff">
            <p class="text-[#244b48] text-sm font-semibold mb-3">Create Store / Salon</p>
            <div class="flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                [(ngModel)]="newStoreName"
                placeholder="e.g. Legends Barber Sandton"
                class="flex-1 px-4 py-2.5 rounded-xl border border-[#e7dcc7] bg-[#fbf8f1] text-[#173634] text-sm placeholder-[#95a2a0] focus:outline-none focus:border-[#0e7975] transition"
              />
                <button
                  type="button"
                  (click)="addStore()"
                  class="px-4 py-2.5 rounded-xl bg-[#c9980a] hover:bg-[#a97e08] text-white text-sm font-semibold transition"
                >
                  Create Store
                </button>
            </div>
            <p class="text-[#7a8a88] text-xs mt-2">Stores created under a training center are marked as Team operation units.</p>
          </div>

          <div class="rounded-2xl border border-[#eadfca] p-4" style="background-color:#ffffff">
            <p class="text-[#244b48] text-sm font-semibold mb-3">Learner Assignment Flow</p>
            <ul class="space-y-2 text-xs text-[#526664]">
              <li>1. Register learner under training center.</li>
              <li>2. Choose assignment: Independent Provider or Store Team.</li>
              <li>3. Store assignments inherit Team operations inside that store dashboard.</li>
            </ul>
            <p class="text-[#0e7975] text-xs mt-3">Next phase: persist store + learner assignment to backend and role access rules.</p>
          </div>
        </div>

        <div class="mt-4 rounded-2xl border border-[#eadfca] overflow-hidden" style="background-color:#ffffff">
          <div class="px-4 py-3 border-b border-[#eadfca] flex items-center justify-between">
            <p class="text-[#173634] text-sm font-semibold">My Stores</p>
            <p class="text-[#849390] text-xs">Business Plan · 23%</p>
          </div>

          @if (stores().length === 0) {
            <div class="px-4 py-6 text-center text-[#7a8a88] text-sm">No stores created yet.</div>
          } @else {
            <div class="divide-y divide-[#efe5d3]">
              @for (store of stores(); track store.id) {
                <div class="px-4 py-3 flex items-center justify-between gap-3">
                  <div>
                    <p class="text-[#173634] text-sm font-medium">{{ store.name }}</p>
                    <p class="text-[#7a8a88] text-xs">Created {{ store.createdAt }}</p>
                  </div>
                  <span class="text-[11px] px-2.5 py-1 rounded-full bg-[#0e7975]/12 text-[#0e7975] border border-[#0e7975]/25">
                    Team 23%
                  </span>
                </div>
              }
            </div>
          }
        </div>
      </div>
    }

    <div class="rounded-2xl border border-[#eadfca] p-5 sm:p-6 mb-6" style="background:#ffffff">
      <div class="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-5">
        <div>
          <p class="text-[#0e7975] text-xs font-semibold tracking-widest uppercase mb-2">Current Plan</p>
      @if (isTeamProvider()) {
        <div class="rounded-2xl border border-white/10 p-5 sm:p-6 mb-6" style="background:#063a36">
          <div class="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-5">
            <div class="max-w-2xl">
              <p class="text-[#c9980a] text-xs font-semibold tracking-widest uppercase mb-2">Branch Management</p>
              <h2 class="text-white text-2xl font-bold" style="font-family:'Sora',sans-serif">Manage Your Locations</h2>
              <p class="text-white/80 text-sm mt-2 leading-relaxed">
                Add and manage multiple branches under your Team plan. Each branch operates as its own location with separate bookings and staff.
              </p>
            </div>
            <div class="grid grid-cols-2 gap-3 min-w-full sm:min-w-[280px] lg:min-w-[320px]">
              <div class="rounded-2xl border border-white/20 bg-white/10 p-4">
                <p class="text-white/60 text-[11px] uppercase tracking-widest mb-1">Branches</p>
                <p class="text-white font-semibold text-lg">{{ workspaceService.stores().length }}</p>
              </div>
              <div class="rounded-2xl border border-white/20 bg-white/10 p-4">
                <p class="text-white/60 text-[11px] uppercase tracking-widest mb-1">Team Plan</p>
                <p class="text-white font-semibold text-sm">23% commission</p>
              </div>
            </div>
          </div>
          <div class="mt-5 rounded-2xl border border-[#eadfca] p-4" style="background-color:#ffffff">
            <p class="text-[#244b48] text-sm font-semibold mb-3">Add Branch Location</p>
            <div class="flex flex-col sm:flex-row gap-2">
              <input type="text" [(ngModel)]="newStoreName"
                     placeholder="e.g. Main Branch — Sandton"
                     class="flex-1 px-4 py-2.5 rounded-xl border border-[#e7dcc7] bg-[#fbf8f1] text-[#173634] text-sm placeholder-[#95a2a0] focus:outline-none focus:border-[#0e7975] transition">
              <button type="button" (click)="addStore()"
                      class="px-4 py-2.5 rounded-xl bg-[#c9980a] hover:bg-[#a97e08] text-white text-sm font-semibold transition">
                Add Branch
              </button>
            </div>
          </div>
          @if (workspaceService.stores().length > 0) {
            <div class="mt-3 rounded-2xl border border-[#eadfca] overflow-hidden" style="background-color:#ffffff">
              <div class="px-4 py-3 border-b border-[#eadfca]">
                <p class="text-[#173634] text-sm font-semibold">Your Branches</p>
              </div>
              <div class="divide-y divide-[#efe5d3]">
                @for (branch of workspaceService.stores(); track branch.id) {
                  <div class="px-4 py-3 flex items-center justify-between gap-3">
                    <div>
                      <p class="text-[#173634] text-sm font-medium">{{ branch.name }}</p>
                      <p class="text-[#7a8a88] text-xs">Added {{ branch.createdAt }}</p>
                    </div>
                    <span class="text-[11px] px-2.5 py-1 rounded-full bg-[#0e7975]/12 text-[#0e7975] border border-[#0e7975]/25">
                      Team 23%
                    </span>
                  </div>
                }
              </div>
            </div>
          }
        </div>
      }

      <div class="rounded-2xl border border-[#eadfca] p-5 sm:p-6 mb-6" style="background:#ffffff">
        <div class="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-5">
          <div>
            <p class="text-[#0e7975] text-xs font-semibold tracking-widest uppercase mb-2">Current Plan</p>
          <h2 class="text-[#173634] text-2xl font-bold leading-tight" style="font-family:'Sora',sans-serif">
            {{ planTitle() }}
          </h2>
          <p class="text-[#526664] text-sm mt-2 max-w-2xl leading-relaxed">
            {{ planDescription() }}
          </p>
        </div>

        <div class="grid grid-cols-2 gap-3 min-w-full sm:min-w-[360px] lg:min-w-[420px]">
          <div class="rounded-2xl border border-[#e7dcc7] bg-[#f8f2e6] p-4">
            <p class="text-[#7a8a88] text-[11px] uppercase tracking-widest mb-1">Provider Type</p>
            <p class="text-[#173634] font-semibold text-sm">{{ providerTypeLabel() }}</p>
          </div>
          <div class="rounded-2xl border border-[#e7dcc7] bg-[#f8f2e6] p-4">
            <p class="text-[#7a8a88] text-[11px] uppercase tracking-widest mb-1">Commission</p>
            <p class="text-[#173634] font-semibold text-sm">{{ commissionLabel() }}</p>
          </div>
          <div class="rounded-2xl border border-[#e7dcc7] bg-[#f8f2e6] p-4">
            <p class="text-[#7a8a88] text-[11px] uppercase tracking-widest mb-1">Approval</p>
            <p class="text-[#173634] font-semibold text-sm">{{ approvalLabel() }}</p>
          </div>
          <div class="rounded-2xl border border-[#e7dcc7] bg-[#f8f2e6] p-4">
            <p class="text-[#7a8a88] text-[11px] uppercase tracking-widest mb-1">Best For</p>
            <p class="text-[#173634] font-semibold text-sm">{{ planAudience() }}</p>
          </div>
        </div>
      </div>
    </div>

    <!-- Stats -->
    <div class="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-6">
      @for (s of stats(); track s.label) {
        <div class="rounded-2xl p-4 sm:p-5 border border-[#eadfca] flex flex-col gap-3" style="background-color:#ffffff">
          <div class="flex items-start justify-between">
            <div>
              <p class="text-[#708381] text-xs mb-1">{{ s.label }}</p>
              @if (loading()) {
                <div class="h-7 w-16 rounded-lg bg-[#f8f2e6] animate-pulse mt-1"></div>
              } @else {
                <p class="text-[#173634] font-bold text-2xl leading-tight" style="font-family:'Sora',sans-serif">{{ s.value }}</p>
              }
            </div>
            <div class="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                 [style.background]="s.bg">
              <lucide-icon [img]="s.icon" [size]="18" [style.color]="s.color"></lucide-icon>
            </div>
          </div>
          <p class="text-xs flex items-center gap-1 text-[#849390]">{{ s.sub }}</p>
        </div>
      }
    </div>

    <div class="grid lg:grid-cols-2 gap-4 sm:gap-6">

      <!-- Upcoming Appointments -->
      <div class="rounded-2xl border border-[#eadfca] overflow-hidden" style="background-color:#ffffff">
        <div class="flex items-center justify-between px-5 py-4 border-b border-[#eadfca]">
          <h2 class="text-[#173634] font-semibold text-sm">Upcoming Appointments</h2>
          <a routerLink="/provider/bookings"
             class="text-[#0e7975] text-xs font-medium hover:text-teal-300 transition">View all</a>
        </div>

        @if (loading()) {
          <div class="flex items-center justify-center py-10">
            <div class="w-5 h-5 border-2 border-[#14F1C6]/30 border-t-[#14F1C6] rounded-full animate-spin"></div>
          </div>
        } @else if (upcomingBookings().length === 0) {
          <div class="px-5 py-8 text-center">
            <lucide-icon [img]="Calendar" [size]="28" class="text-[#d7d0c2] mx-auto mb-2"></lucide-icon>
            <p class="text-[#849390] text-sm">No upcoming appointments</p>
          </div>
        } @else {
          <div class="divide-y divide-[#efe5d3]">
            @for (b of upcomingBookings(); track b.id) {
              <div class="flex items-center gap-3 px-5 py-3.5">
                <div class="w-9 h-9 rounded-full bg-[#0e7975] flex items-center justify-center text-xs font-bold text-white flex-shrink-0">
                  {{ initials(b.data.customer_name) }}
                </div>
                <div class="flex-1 min-w-0">
                  <p class="text-[#173634] text-sm font-medium truncate">{{ b.data.customer_name || 'Customer #' + b.data.customer_id }}</p>
                  <p class="text-[#849390] text-xs truncate">{{ b.data.service_title || 'Service' }}</p>
                </div>
                <div class="text-right flex-shrink-0">
                  <p class="text-[#526664] text-xs font-medium">{{ b.data.booking_date }}</p>
                  <p class="text-[#849390] text-xs">{{ b.data.booking_time }}</p>
                </div>
                <span class="text-xs px-2 py-0.5 rounded-full border font-medium flex-shrink-0"
                      [ngClass]="statusConfig[b.data.status]?.cls">
                  {{ statusConfig[b.data.status]?.label }}
                </span>
              </div>
            }
          </div>
        }

        <div class="px-5 py-3 border-t border-[#eadfca]">
          <a routerLink="/provider/bookings"
             class="text-[#0e7975] text-xs font-medium hover:text-teal-300 transition flex items-center gap-1">
            View all bookings <lucide-icon [img]="ChevronRight" [size]="12"></lucide-icon>
          </a>
        </div>
      </div>

      <!-- Pending Actions -->
      <div class="rounded-2xl border border-[#eadfca] overflow-hidden" style="background-color:#ffffff">
        <div class="flex items-center justify-between px-5 py-4 border-b border-[#eadfca]">
          <h2 class="text-[#173634] font-semibold text-sm">Require Action</h2>
          @if (!loading()) {
            <span class="text-xs text-[#849390] bg-[#f8f2e6] px-2 py-0.5 rounded-full">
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
            <p class="text-[#849390] text-sm">All caught up — no pending actions</p>
          </div>
        } @else {
          <div class="divide-y divide-[#efe5d3]">
            @for (b of pendingBookings(); track b.id) {
              <div class="flex items-center gap-3 px-5 py-3.5">
                <div class="w-9 h-9 rounded-full bg-gradient-to-br from-amber-500 to-orange-500 flex items-center justify-center text-xs font-bold text-white flex-shrink-0">
                  {{ initials(b.data.customer_name) }}
                </div>
                <div class="flex-1 min-w-0">
                  <p class="text-[#173634] text-sm font-medium truncate">{{ b.data.service_title || 'Service' }}</p>
                  <p class="text-[#849390] text-xs">{{ b.data.customer_name || 'Customer' }} · {{ b.data.booking_date }}</p>
                </div>
                <span class="text-xs px-2 py-0.5 rounded-full border border-amber-500/20 bg-amber-500/10 text-amber-400 font-medium flex-shrink-0">
                  Pending
                </span>
              </div>
            }
          </div>
        }

        <div class="px-5 py-3 border-t border-[#eadfca]">
          <a routerLink="/provider/bookings"
             class="text-[#0e7975] text-xs font-medium hover:text-teal-300 transition flex items-center gap-1">
            Manage bookings <lucide-icon [img]="ChevronRight" [size]="12"></lucide-icon>
          </a>
        </div>
      </div>

    </div>

    <!-- Revenue bar chart -->
    @if (!loading() && monthlyRevenue().length > 0) {
      <div class="mt-4 rounded-2xl border border-[#eadfca] p-5" style="background-color:#ffffff">
        <h2 class="text-[#173634] font-semibold text-sm mb-5">
          Monthly Revenue
          <span class="ml-1.5 text-[#849390] font-normal text-xs">(completed bookings)</span>
        </h2>
        <div class="flex items-end gap-2 h-28">
          @for (m of monthlyRevenue(); track m.month) {
            <div class="flex-1 flex flex-col items-center gap-1 min-w-0">
              <span class="text-[#708381] text-[10px] truncate w-full text-center">
                @if (m.value > 0) { R{{ (m.value / 1000).toFixed(1) }}k }
              </span>
              <div class="w-full rounded-t-lg transition-all"
                   [style.height]="((m.value / maxMonthRevenue()) * 72 + 4) + 'px'"
                   [style.background]="m.isCurrent ? '#0e7975' : 'rgba(14,121,117,0.20)'">
              </div>
              <span class="text-[#849390] text-[10px]">{{ m.month }}</span>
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
  readonly workspaceService = inject(ProviderWorkspaceService);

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
  get stores() { return this.workspaceService.stores; }
  learnerAssignments = signal<{ id: number; learnerName: string; assignmentType: 'independent' | 'store' }[]>([]);
  newStoreName = '';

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
      icon: Briefcase, color: '#0e7975', bg: 'rgba(14,121,117,0.1)',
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

  currentUser = computed(() => this.userService.getUser);
  isTrainingCenter = computed(() => this.currentUser()?.metadata?.provider_type === 'training_center');
  isTeamProvider = computed(() => this.currentUser()?.metadata?.provider_type === 'salon');

  providerTypeLabel = computed(() => {
    switch (this.currentUser()?.metadata?.provider_type) {
      case 'training_center':
        return 'Training Center';
      case 'salon':
        return 'Registered Business';
      default:
        return 'Independent Provider';
    }
  });

  pricingTier = computed<'academy' | 'team' | 'solo'>(() => {
    const providerType = this.currentUser()?.metadata?.provider_type;
    if (providerType === 'training_center') return 'academy';
    if (providerType === 'salon') return 'team';
    return 'solo';
  });

  planTitle = computed(() => {
    switch (this.pricingTier()) {
      case 'academy':
        return 'Academy Plan';
      case 'team':
        return 'Business Plan';
      default:
        return 'Solo Plan';
    }
  });

  commissionLabel = computed(() => {
    switch (this.pricingTier()) {
      case 'academy':
        return '20% per completed booking';
      case 'team':
        return '23% per completed booking';
      default:
        return '25% per completed booking';
    }
  });

  planAudience = computed(() => {
    switch (this.pricingTier()) {
      case 'academy':
        return 'Training centers';
      case 'team':
        return 'Teams and salons';
      default:
        return 'Independent providers';
    }
  });

  approvalLabel = computed(() =>
    this.currentUser()?.metadata?.verification_path === 'partner_fast_track'
      ? 'Fast-tracked approval'
      : 'Manual review flow'
  );

  planDescription = computed(() => {
    switch (this.pricingTier()) {
      case 'academy':
        return 'Your account is set up for training-center onboarding, graduate placement, and academy-led provider growth inside the Waasha ecosystem.';
      case 'team':
        return 'Your dashboard is configured for a team or salon business managing multiple staff, higher booking volume, and a shared business profile.';
      default:
        return 'Your dashboard is configured for a solo provider running an independent service business and managing bookings directly.';
    }
  });

  addStore() {
    this.workspaceService.addStore(this.newStoreName);
    this.newStoreName = '';
  }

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
