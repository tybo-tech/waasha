import { Component, inject, OnInit, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import {
  LucideAngularModule,
  CheckCircle, XCircle, Eye, Clock, Shield,
  Mail, Phone, MapPin, Calendar, UserCheck, ExternalLink,
} from 'lucide-angular';
import { UserService } from '../../../../services/user.service';
import { User } from '../../../../models/User';
import { DrawerComponent } from '../../../../shared/components/drawer/drawer.component';

type ProviderTab = 'pending' | 'approved' | 'rejected';

const AVATAR_GRADIENTS = [
  'from-[#3B82F6] to-[#7C5CFF]',
  'from-[#14F1C6] to-[#3B82F6]',
  'from-[#7C5CFF] to-[#EC4899]',
  'from-[#22C55E] to-[#14F1C6]',
  'from-[#F59E0B] to-[#EF4444]',
  'from-[#EC4899] to-[#7C5CFF]',
];

@Component({
  selector: 'app-providers-list',
  standalone: true,
  imports: [CommonModule, RouterLink, LucideAngularModule, DrawerComponent],
  template: `
    <!-- Provider detail drawer -->
    <app-drawer [open]="drawerOpen" [title]="selectedProvider?.name || 'Provider'" (closed)="closeDrawer()">
      @if (selectedProvider) {
        <div class="p-5 sm:p-6 space-y-5">

          <!-- Avatar + name -->
          <div class="flex flex-col items-center text-center gap-3 py-4">
            <div class="w-16 h-16 rounded-2xl bg-gradient-to-br flex items-center justify-center text-lg font-bold text-white"
                 [ngClass]="avatarColor(selectedProvider.name)">
              {{ initials(selectedProvider.name) }}
            </div>
            <div>
              <p class="text-white/90 font-semibold text-base">{{ selectedProvider.name }}</p>
              <div class="mt-1.5">
                <span class="text-xs px-2 py-0.5 rounded-md border"
                      [ngClass]="verificationCls(selectedProvider)">
                  {{ verificationLabel(selectedProvider) }}
                </span>
              </div>
            </div>
          </div>

          <!-- Details -->
          <div class="space-y-3">
            <div class="flex items-center gap-3 px-4 py-3 rounded-xl" style="background-color:#0B0F14">
              <lucide-icon [img]="Mail" [size]="15" class="text-white/30 flex-shrink-0"></lucide-icon>
              <div class="min-w-0">
                <p class="text-white/30 text-[10px] uppercase tracking-wider">Email</p>
                <p class="text-white/70 text-sm truncate">{{ selectedProvider.email }}</p>
              </div>
            </div>
            @if (selectedProvider.phone) {
              <div class="flex items-center gap-3 px-4 py-3 rounded-xl" style="background-color:#0B0F14">
                <lucide-icon [img]="Phone" [size]="15" class="text-white/30 flex-shrink-0"></lucide-icon>
                <div>
                  <p class="text-white/30 text-[10px] uppercase tracking-wider">Phone</p>
                  <p class="text-white/70 text-sm">{{ selectedProvider.phone }}</p>
                </div>
              </div>
            }
            @if (selectedProvider.address) {
              <div class="flex items-center gap-3 px-4 py-3 rounded-xl" style="background-color:#0B0F14">
                <lucide-icon [img]="MapPin" [size]="15" class="text-white/30 flex-shrink-0"></lucide-icon>
                <div class="min-w-0">
                  <p class="text-white/30 text-[10px] uppercase tracking-wider">Address</p>
                  <p class="text-white/70 text-sm truncate">{{ selectedProvider.address }}</p>
                </div>
              </div>
            }
            <div class="flex items-center gap-3 px-4 py-3 rounded-xl" style="background-color:#0B0F14">
              <lucide-icon [img]="Calendar" [size]="15" class="text-white/30 flex-shrink-0"></lucide-icon>
              <div>
                <p class="text-white/30 text-[10px] uppercase tracking-wider">Applied</p>
                <p class="text-white/70 text-sm">{{ selectedProvider.created_at | date:'d MMM yyyy' }}</p>
              </div>
            </div>
            @if (selectedProvider.verified_at) {
              <div class="flex items-center gap-3 px-4 py-3 rounded-xl" style="background-color:#0B0F14">
                <lucide-icon [img]="Shield" [size]="15" class="text-white/30 flex-shrink-0"></lucide-icon>
                <div>
                  <p class="text-white/30 text-[10px] uppercase tracking-wider">Verified</p>
                  <p class="text-white/70 text-sm">{{ selectedProvider.verified_at | date:'d MMM yyyy' }}</p>
                </div>
              </div>
            }
          </div>

          <!-- View full profile -->
          <a [routerLink]="['/admin/providers', selectedProvider.id]"
             class="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl border border-[#3B82F6]/25 bg-[#3B82F6]/10 text-[#3B82F6] text-sm font-medium hover:bg-[#3B82F6]/20 transition cursor-pointer">
            <lucide-icon [img]="ExternalLink" [size]="14"></lucide-icon>
            View Full Profile
          </a>

          <!-- Verification actions -->
          @if (selectedProvider.statusId === 3) {
            <div class="flex gap-2.5 pt-2 pb-4">
              <button type="button" (click)="reject(selectedProvider)"
                      [disabled]="saving()"
                      class="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-red-500/10 text-red-400 border border-red-500/20 text-sm font-semibold hover:bg-red-500/20 transition disabled:opacity-40 cursor-pointer">
                <lucide-icon [img]="XCircle" [size]="15"></lucide-icon>
                Reject
              </button>
              <button type="button" (click)="approve(selectedProvider)"
                      [disabled]="saving()"
                      class="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-sm font-semibold hover:bg-emerald-500/20 transition disabled:opacity-40 cursor-pointer">
                <lucide-icon [img]="CheckCircle" [size]="15"></lucide-icon>
                {{ saving() ? 'Saving…' : 'Approve' }}
              </button>
            </div>
          } @else if (selectedProvider.statusId === 1) {
            <button type="button" (click)="reject(selectedProvider)"
                    [disabled]="saving()"
                    class="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-red-500/10 text-red-400 border border-red-500/20 text-sm font-semibold hover:bg-red-500/20 transition disabled:opacity-40 cursor-pointer">
              <lucide-icon [img]="XCircle" [size]="15"></lucide-icon>
              {{ saving() ? 'Saving…' : 'Revoke Approval' }}
            </button>
          } @else if (selectedProvider.statusId === 4) {
            <button type="button" (click)="approve(selectedProvider)"
                    [disabled]="saving()"
                    class="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-sm font-semibold hover:bg-emerald-500/20 transition disabled:opacity-40 cursor-pointer">
              <lucide-icon [img]="CheckCircle" [size]="15"></lucide-icon>
              {{ saving() ? 'Saving…' : 'Approve' }}
            </button>
          }

        </div>
      }
    </app-drawer>

    <!-- Pending count banner -->
    @if (!loading() && pendingCount() > 0) {
      <div class="flex items-center gap-3 px-4 py-3 rounded-xl border border-amber-500/20 bg-amber-500/8 mb-4">
        <lucide-icon [img]="Clock" [size]="16" class="text-amber-400 flex-shrink-0"></lucide-icon>
        <p class="text-amber-300 text-sm font-medium">
          {{ pendingCount() }} provider{{ pendingCount() === 1 ? '' : 's' }} awaiting review
        </p>
      </div>
    }

    <!-- Main panel -->
    <div class="rounded-2xl border border-white/5 overflow-hidden" style="background-color:#121821">

      <!-- Header -->
      <div class="flex flex-col sm:flex-row sm:items-center gap-3 px-5 py-4 border-b border-white/5">
        <h2 class="text-white/80 font-semibold text-sm flex-1">Provider Verification</h2>
      </div>

      <!-- Tabs -->
      <div class="flex gap-1 px-5 py-3 border-b border-white/5">
        @for (tab of tabs; track tab.id) {
          <button (click)="activeTab.set(tab.id)"
                  class="px-3 py-1.5 rounded-lg text-xs font-medium transition cursor-pointer"
                  [ngClass]="activeTab() === tab.id
                    ? tab.activeCls
                    : 'text-white/35 hover:text-white/60 hover:bg-white/4 border border-transparent'">
            {{ tab.label }}
            <span class="ml-1 text-[10px] opacity-60">({{ countForTab(tab.id) }})</span>
          </button>
        }
      </div>

      <!-- Loading -->
      @if (loading()) {
        <div class="flex items-center justify-center py-16">
          <div class="w-5 h-5 border-2 border-[#3B82F6]/30 border-t-[#3B82F6] rounded-full animate-spin"></div>
        </div>
      }

      <!-- Empty -->
      @if (!loading() && filtered().length === 0) {
        <div class="flex flex-col items-center justify-center py-16 text-center px-8">
          <lucide-icon [img]="UserCheck" [size]="32" class="text-white/10 mb-3"></lucide-icon>
          <p class="text-white/30 text-sm">
            {{ activeTab() === 'pending' ? 'No pending providers — all caught up!' : 'No providers in this category yet' }}
          </p>
        </div>
      }

      <!-- Provider rows -->
      @if (!loading() && filtered().length > 0) {
        <div class="divide-y divide-white/4">
          @for (p of filtered(); track p.id) {
            <div class="flex flex-col sm:flex-row sm:items-center gap-4 px-5 py-4">

              <!-- Avatar + info -->
              <div class="flex items-center gap-4 flex-1 min-w-0">
                <div class="w-11 h-11 rounded-xl bg-gradient-to-br flex items-center justify-center text-sm font-bold text-white flex-shrink-0"
                     [ngClass]="avatarColor(p.name)">{{ initials(p.name) }}</div>
                <div class="min-w-0">
                  <p class="text-white/85 font-semibold text-sm truncate">{{ p.name }}</p>
                  <p class="text-white/40 text-xs truncate">{{ p.email }}</p>
                  <p class="text-white/25 text-xs mt-0.5">
                    {{ p.phone ? p.phone + ' · ' : '' }}Applied {{ p.created_at | date:'d MMM yyyy' }}
                  </p>
                </div>
              </div>

              <!-- Status + actions -->
              <div class="flex items-center gap-2 flex-shrink-0">
                <span class="text-xs px-2 py-0.5 rounded-md border mr-1 hidden sm:inline"
                      [ngClass]="verificationCls(p)">
                  {{ verificationLabel(p) }}
                </span>

                @if (p.statusId === 3) {
                  <button (click)="approve(p)"
                          [disabled]="saving()"
                          class="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-xs font-semibold hover:bg-emerald-500/20 transition disabled:opacity-40 cursor-pointer">
                    <lucide-icon [img]="CheckCircle" [size]="13"></lucide-icon> Approve
                  </button>
                  <button (click)="reject(p)"
                          [disabled]="saving()"
                          class="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-red-500/10 text-red-400 border border-red-500/20 text-xs font-semibold hover:bg-red-500/20 transition disabled:opacity-40 cursor-pointer">
                    <lucide-icon [img]="XCircle" [size]="13"></lucide-icon> Reject
                  </button>
                } @else if (p.statusId === 1) {
                  <button (click)="reject(p)"
                          [disabled]="saving()"
                          class="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-red-500/10 text-red-400 border border-red-500/20 text-xs font-semibold hover:bg-red-500/20 transition disabled:opacity-40 cursor-pointer">
                    <lucide-icon [img]="XCircle" [size]="13"></lucide-icon> Revoke
                  </button>
                } @else if (p.statusId === 4) {
                  <button (click)="approve(p)"
                          [disabled]="saving()"
                          class="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-xs font-semibold hover:bg-emerald-500/20 transition disabled:opacity-40 cursor-pointer">
                    <lucide-icon [img]="CheckCircle" [size]="13"></lucide-icon> Re-approve
                  </button>
                }

                <button (click)="openDrawer(p)"
                        class="p-2 rounded-xl text-white/30 hover:text-white/60 hover:bg-white/5 transition cursor-pointer" title="View details">
                  <lucide-icon [img]="Eye" [size]="15"></lucide-icon>
                </button>
              </div>

            </div>
          }
        </div>

        <div class="px-5 py-3 border-t border-white/5">
          <p class="text-white/30 text-xs">{{ filtered().length }} of {{ providers().length }} providers</p>
        </div>
      }

    </div>
  `,
})
export class ProvidersListComponent implements OnInit {
  private userService = inject(UserService);
  private router = inject(Router);

  readonly CheckCircle = CheckCircle;
  readonly XCircle = XCircle;
  readonly Eye = Eye;
  readonly Clock = Clock;
  readonly Shield = Shield;
  readonly Mail = Mail;
  readonly Phone = Phone;
  readonly MapPin = MapPin;
  readonly Calendar = Calendar;
  readonly UserCheck = UserCheck;
  readonly ExternalLink = ExternalLink;

  readonly tabs = [
    { id: 'pending'  as ProviderTab, label: 'Pending',  activeCls: 'bg-amber-500/15 text-amber-400 border border-amber-500/25'   },
    { id: 'approved' as ProviderTab, label: 'Approved', activeCls: 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/25' },
    { id: 'rejected' as ProviderTab, label: 'Rejected', activeCls: 'bg-red-500/15 text-red-400 border border-red-500/25'         },
  ];

  providers = signal<User[]>([]);
  loading = signal(true);
  saving = signal(false);
  activeTab = signal<ProviderTab>('pending');
  drawerOpen = false;
  selectedProvider: User | null = null;

  pendingCount = computed(() => this.providers().filter(p => p.statusId === 3).length);

  filtered = computed(() => {
    const tab = this.activeTab();
    return this.providers().filter(p => {
      if (tab === 'pending')  return p.statusId === 3;
      if (tab === 'approved') return p.statusId === 1;
      if (tab === 'rejected') return p.statusId === 4;
      return true;
    });
  });

  ngOnInit() {
    this.load();
  }

  load() {
    this.loading.set(true);
    this.userService.users().subscribe({
      next: (users) => {
        this.providers.set((users ?? []).filter(u => u.role === 'service_provider'));
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  countForTab(tab: ProviderTab): number {
    if (tab === 'pending')  return this.providers().filter(p => p.statusId === 3).length;
    if (tab === 'approved') return this.providers().filter(p => p.statusId === 1).length;
    if (tab === 'rejected') return this.providers().filter(p => p.statusId === 4).length;
    return 0;
  }

  openDrawer(p: User) {
    this.selectedProvider = p;
    this.drawerOpen = true;
  }

  closeDrawer() {
    this.drawerOpen = false;
    this.selectedProvider = null;
  }

  approve(p: User) {
    this.saving.set(true);
    const now = new Date().toISOString();
    this.userService.updateStatus(p.id, 1, { is_verified: 1, verified_at: now }).subscribe({
      next: () => {
        this.providers.update(list =>
          list.map(x => x.id === p.id ? { ...x, statusId: 1, is_verified: 1, verified_at: now } : x)
        );
        if (this.selectedProvider?.id === p.id) {
          this.selectedProvider = { ...p, statusId: 1, is_verified: 1, verified_at: now };
        }
        this.saving.set(false);
      },
      error: () => this.saving.set(false),
    });
  }

  reject(p: User) {
    this.saving.set(true);
    this.userService.updateStatus(p.id, 4, { is_verified: 0 }).subscribe({
      next: () => {
        this.providers.update(list =>
          list.map(x => x.id === p.id ? { ...x, statusId: 4, is_verified: 0 } : x)
        );
        if (this.selectedProvider?.id === p.id) {
          this.selectedProvider = { ...p, statusId: 4, is_verified: 0 };
        }
        this.saving.set(false);
      },
      error: () => this.saving.set(false),
    });
  }

  initials(name: string): string {
    return (name || '?').split(' ').map(w => w[0]).slice(0, 2).join('').toUpperCase();
  }

  avatarColor(name: string): string {
    return AVATAR_GRADIENTS[(name?.charCodeAt(0) ?? 0) % AVATAR_GRADIENTS.length];
  }

  verificationLabel(p: User): string {
    if (p.statusId === 3) return 'Pending';
    if (p.statusId === 1) return 'Approved';
    if (p.statusId === 4) return 'Rejected';
    return 'Unknown';
  }

  verificationCls(p: User): string {
    if (p.statusId === 3) return 'bg-amber-500/15 text-amber-400 border-amber-500/20';
    if (p.statusId === 1) return 'bg-emerald-500/15 text-emerald-400 border-emerald-500/20';
    if (p.statusId === 4) return 'bg-red-500/15 text-red-400 border-red-500/20';
    return 'bg-white/5 text-white/30 border-white/10';
  }
}
