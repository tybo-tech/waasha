import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import {
  LucideAngularModule,
  Users, Building2, Calendar, DollarSign,
  TrendingUp, TrendingDown, CheckCircle, XCircle, ChevronRight,
} from 'lucide-angular';

@Component({
  selector: 'app-admin-overview',
  standalone: true,
  imports: [CommonModule, RouterLink, LucideAngularModule],
  template: `
    <!-- Stats -->
    <div class="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-6">
      @for (s of stats; track s.label) {
        <div class="rounded-2xl p-4 sm:p-5 border border-white/5 flex flex-col gap-3" style="background-color:#121821">
          <div class="flex items-start justify-between">
            <div>
              <p class="text-white/40 text-xs mb-1">{{ s.label }}</p>
              <p class="text-white font-bold text-2xl leading-tight" style="font-family:'Sora',sans-serif">{{ s.value }}</p>
            </div>
            <div class="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                 [style.background]="s.bg">
              <lucide-icon [img]="s.icon" [size]="18" [style.color]="s.color"></lucide-icon>
            </div>
          </div>
          <p class="text-xs flex items-center gap-1" [ngClass]="s.up ? 'text-emerald-400' : 'text-red-400'">
            <lucide-icon [img]="s.up ? TrendingUp : TrendingDown" [size]="11"></lucide-icon>
            {{ s.trend }}
          </p>
        </div>
      }
    </div>

    <div class="grid lg:grid-cols-2 gap-4 sm:gap-6">

      <!-- Provider Verification Queue -->
      <div class="rounded-2xl border border-white/5 overflow-hidden" style="background-color:#121821">
        <div class="flex items-center justify-between px-5 py-4 border-b border-white/5">
          <h2 class="text-white/80 font-semibold text-sm">Pending Verification</h2>
          <span class="text-xs text-white/30 bg-white/5 px-2 py-0.5 rounded-full">{{ pendingProviders.length }} pending</span>
        </div>
        <div class="divide-y divide-white/4">
          @for (p of pendingProviders; track p.id) {
            <div class="flex items-center gap-3 px-5 py-3.5">
              <div class="w-9 h-9 rounded-xl bg-gradient-to-br flex items-center justify-center text-xs font-bold text-white flex-shrink-0"
                   [ngClass]="p.avatarColor">{{ p.avatar }}</div>
              <div class="flex-1 min-w-0">
                <p class="text-white/80 text-sm font-medium truncate">{{ p.name }}</p>
                <p class="text-white/30 text-xs">{{ p.category }} · {{ p.submitted }}</p>
              </div>
              <div class="flex items-center gap-1.5 flex-shrink-0">
                <button class="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20 transition cursor-pointer" title="Approve">
                  <lucide-icon [img]="CheckCircle" [size]="14"></lucide-icon>
                </button>
                <button class="p-1.5 rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500/20 transition cursor-pointer" title="Reject">
                  <lucide-icon [img]="XCircle" [size]="14"></lucide-icon>
                </button>
              </div>
            </div>
          }
        </div>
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
        <div class="divide-y divide-white/4">
          @for (b of mockBookings; track b.id) {
            <div class="flex items-center gap-3 px-5 py-3">
              <div class="flex-1 min-w-0">
                <p class="text-white/80 text-sm font-medium truncate">{{ b.service }}</p>
                <p class="text-white/30 text-xs truncate">{{ b.customer }} · {{ b.provider }}</p>
              </div>
              <div class="flex flex-col items-end gap-1 flex-shrink-0">
                <span class="text-xs px-2 py-0.5 rounded-full border font-medium"
                      [ngClass]="statusConfig[b.status]?.cls">
                  {{ statusConfig[b.status]?.label }}
                </span>
                <span class="text-white/30 text-xs">R {{ b.price }}</span>
              </div>
            </div>
          }
        </div>
      </div>

    </div>
  `,
})
export class AdminOverviewComponent {
  readonly TrendingUp = TrendingUp;
  readonly TrendingDown = TrendingDown;
  readonly CheckCircle = CheckCircle;
  readonly XCircle = XCircle;
  readonly ChevronRight = ChevronRight;

  stats = [
    { label: 'Total Users',      value: '2,341', trend: '+12% this month',    up: true, icon: Users,       color: '#3B82F6', bg: 'rgba(59,130,246,0.1)' },
    { label: 'Active Providers', value: '284',   trend: '3 pending review',   up: true, icon: Building2,   color: '#14F1C6', bg: 'rgba(20,241,198,0.1)' },
    { label: 'Monthly Bookings', value: '1,890', trend: '+18% vs last month', up: true, icon: Calendar,    color: '#7C5CFF', bg: 'rgba(124,92,255,0.1)' },
    { label: 'Platform Revenue', value: 'R 48k', trend: '+22% vs last month', up: true, icon: DollarSign,  color: '#22C55E', bg: 'rgba(34,197,94,0.1)'  },
  ];

  pendingProviders = [
    { id: 1, name: 'Elite Barbers SA',  category: 'Hair & Beauty', phone: '+27 82 345 6789', submitted: '2 days ago',  avatar: 'EB', avatarColor: 'from-[#7C5CFF] to-[#3B82F6]' },
    { id: 2, name: 'QuickFix Plumbing', category: 'Home Services', phone: '+27 71 234 5678', submitted: '1 day ago',   avatar: 'QF', avatarColor: 'from-[#3B82F6] to-[#14F1C6]' },
    { id: 3, name: 'Shine Clean Co.',   category: 'Cleaning',      phone: '+27 83 456 7890', submitted: '3 hours ago', avatar: 'SC', avatarColor: 'from-[#14F1C6] to-[#22C55E]' },
  ];

  mockBookings = [
    { id: 'BK-001', service: "Women's Haircut", customer: 'Sarah M.',  provider: 'Glam Studio',   date: 'Today, 2:00 PM',     status: 'in_progress', price: 180  },
    { id: 'BK-002', service: 'Home Cleaning',   customer: 'James K.',  provider: 'CleanPro',      date: 'Today, 9:00 AM',     status: 'completed',   price: 350  },
    { id: 'BK-003', service: 'Beard Trim',      customer: 'Thabo N.',  provider: 'Elite Barbers', date: 'Tomorrow, 11:00 AM', status: 'accepted',    price: 80   },
    { id: 'BK-004', service: 'Plumbing Fix',    customer: 'Emma W.',   provider: 'QuickFix',      date: 'Mar 18, 3:00 PM',    status: 'pending',     price: 450  },
    { id: 'BK-005', service: 'Photography',     customer: 'Priya D.',  provider: 'Snap Studio',   date: 'Mar 20, 10:00 AM',   status: 'accepted',    price: 1200 },
  ];

  statusConfig: Record<string, { label: string; cls: string }> = {
    in_progress: { label: 'In Progress', cls: 'bg-[#7C5CFF]/15 text-purple-400 border-purple-500/20' },
    completed:   { label: 'Completed',   cls: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/20' },
    accepted:    { label: 'Accepted',    cls: 'bg-[#3B82F6]/15 text-blue-400 border-blue-500/20' },
    pending:     { label: 'Pending',     cls: 'bg-amber-500/15 text-amber-400 border-amber-500/20' },
    cancelled:   { label: 'Cancelled',   cls: 'bg-red-500/15 text-red-400 border-red-500/20' },
  };
}
