import { Component, inject, OnInit, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  LucideAngularModule,
  Search, Eye, UserX, UserCheck, X,
  Mail, Phone, MapPin, Calendar, Shield, User as UserIcon,
} from 'lucide-angular';
import { UserService } from '../../../../services/user.service';
import { User } from '../../../../models/User';
import { DrawerComponent } from '../../../../shared/components/drawer/drawer.component';

type RoleFilter = 'all' | 'client' | 'service_provider';

const AVATAR_GRADIENTS = [
  'from-[#3B82F6] to-[#7C5CFF]',
  'from-[#14F1C6] to-[#3B82F6]',
  'from-[#7C5CFF] to-[#EC4899]',
  'from-[#22C55E] to-[#14F1C6]',
  'from-[#F59E0B] to-[#EF4444]',
  'from-[#EC4899] to-[#7C5CFF]',
];

@Component({
  selector: 'app-users-list',
  standalone: true,
  imports: [CommonModule, FormsModule, LucideAngularModule, DrawerComponent],
  template: `
    <!-- User detail drawer -->
    <app-drawer [open]="drawerOpen" [title]="selectedUser?.name || 'User'" (closed)="closeDrawer()">
      @if (selectedUser) {
        <div class="p-5 sm:p-6 space-y-5">

          <!-- Avatar + name -->
          <div class="flex flex-col items-center text-center gap-3 py-4">
            <div class="w-16 h-16 rounded-2xl bg-gradient-to-br flex items-center justify-center text-lg font-bold text-white"
                 [ngClass]="avatarColor(selectedUser.name)">
              {{ initials(selectedUser.name) }}
            </div>
            <div>
              <p class="text-white/90 font-semibold text-base">{{ selectedUser.name }}</p>
              <div class="flex items-center justify-center gap-2 mt-1.5">
                <span class="text-xs px-2 py-0.5 rounded-md border"
                      [ngClass]="selectedUser.role === 'service_provider'
                        ? 'bg-[#14F1C6]/10 text-[#14F1C6] border-[#14F1C6]/20'
                        : 'bg-[#3B82F6]/10 text-[#3B82F6] border-[#3B82F6]/20'">
                  {{ selectedUser.role === 'service_provider' ? 'Provider' : 'Client' }}
                </span>
                <span class="text-xs px-2 py-0.5 rounded-md border"
                      [ngClass]="statusCls(selectedUser.statusId)">
                  {{ statusLabel(selectedUser.statusId) }}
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
                <p class="text-white/70 text-sm truncate">{{ selectedUser.email }}</p>
              </div>
            </div>
            @if (selectedUser.phone) {
              <div class="flex items-center gap-3 px-4 py-3 rounded-xl" style="background-color:#0B0F14">
                <lucide-icon [img]="Phone" [size]="15" class="text-white/30 flex-shrink-0"></lucide-icon>
                <div>
                  <p class="text-white/30 text-[10px] uppercase tracking-wider">Phone</p>
                  <p class="text-white/70 text-sm">{{ selectedUser.phone }}</p>
                </div>
              </div>
            }
            @if (selectedUser.address) {
              <div class="flex items-center gap-3 px-4 py-3 rounded-xl" style="background-color:#0B0F14">
                <lucide-icon [img]="MapPin" [size]="15" class="text-white/30 flex-shrink-0"></lucide-icon>
                <div class="min-w-0">
                  <p class="text-white/30 text-[10px] uppercase tracking-wider">Address</p>
                  <p class="text-white/70 text-sm truncate">{{ selectedUser.address }}</p>
                </div>
              </div>
            }
            <div class="flex items-center gap-3 px-4 py-3 rounded-xl" style="background-color:#0B0F14">
              <lucide-icon [img]="Calendar" [size]="15" class="text-white/30 flex-shrink-0"></lucide-icon>
              <div>
                <p class="text-white/30 text-[10px] uppercase tracking-wider">Joined</p>
                <p class="text-white/70 text-sm">{{ selectedUser.created_at | date:'d MMM yyyy' }}</p>
              </div>
            </div>
          </div>

          <!-- Actions -->
          @if (selectedUser.statusId !== 4) {
            <button type="button" (click)="deactivate(selectedUser)"
                    [disabled]="saving()"
                    class="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-red-500/10 text-red-400 border border-red-500/20 text-sm font-semibold hover:bg-red-500/20 transition disabled:opacity-40 cursor-pointer">
              <lucide-icon [img]="UserX" [size]="15"></lucide-icon>
              {{ saving() ? 'Saving…' : 'Deactivate Account' }}
            </button>
          } @else {
            <button type="button" (click)="activate(selectedUser)"
                    [disabled]="saving()"
                    class="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-sm font-semibold hover:bg-emerald-500/20 transition disabled:opacity-40 cursor-pointer">
              <lucide-icon [img]="UserCheck" [size]="15"></lucide-icon>
              {{ saving() ? 'Saving…' : 'Reactivate Account' }}
            </button>
          }

        </div>
      }
    </app-drawer>

    <!-- Page -->
    <div class="rounded-2xl border border-white/5 overflow-hidden" style="background-color:#121821">

      <!-- Header -->
      <div class="flex flex-col sm:flex-row sm:items-center gap-3 px-5 py-4 border-b border-white/5">
        <h2 class="text-white/80 font-semibold text-sm flex-1">All Users</h2>
        <div class="flex items-center gap-2 bg-white/4 border border-white/8 rounded-xl px-3 py-2">
          <lucide-icon [img]="Search" [size]="14" class="text-white/30 flex-shrink-0"></lucide-icon>
          <input [(ngModel)]="searchQuery" placeholder="Search by name or email…"
                 class="bg-transparent text-white/70 text-sm outline-none placeholder-white/25 w-40 sm:w-52">
        </div>
      </div>

      <!-- Role filter tabs -->
      <div class="flex gap-1 px-5 py-3 border-b border-white/5">
        @for (tab of roleTabs; track tab.id) {
          <button (click)="roleFilter.set(tab.id)"
                  class="px-3 py-1.5 rounded-lg text-xs font-medium transition cursor-pointer"
                  [ngClass]="roleFilter() === tab.id
                    ? 'bg-[#3B82F6]/15 text-[#3B82F6] border border-[#3B82F6]/25'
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
          <lucide-icon [img]="UserIcon" [size]="32" class="text-white/10 mb-3"></lucide-icon>
          <p class="text-white/30 text-sm">No users found</p>
          <p class="text-white/15 text-xs mt-1">Try adjusting the filter or search term</p>
        </div>
      }

      <!-- Mobile cards -->
      @if (!loading() && filtered().length > 0) {
        <div class="sm:hidden divide-y divide-white/4">
          @for (u of filtered(); track u.id) {
            <div class="flex items-center gap-3 px-4 py-3.5">
              <div class="w-9 h-9 rounded-full bg-gradient-to-br flex items-center justify-center text-xs font-bold text-white flex-shrink-0"
                   [ngClass]="avatarColor(u.name)">{{ initials(u.name) }}</div>
              <div class="flex-1 min-w-0">
                <p class="text-white/80 text-sm font-medium">{{ u.name }}</p>
                <p class="text-white/30 text-xs truncate">{{ u.email }}</p>
                <div class="flex items-center gap-2 mt-1">
                  <span class="text-xs px-1.5 py-0.5 rounded-md border"
                        [ngClass]="u.role === 'service_provider' ? 'bg-[#14F1C6]/10 text-[#14F1C6] border-[#14F1C6]/20' : 'bg-[#3B82F6]/10 text-[#3B82F6] border-[#3B82F6]/20'">
                    {{ u.role === 'service_provider' ? 'Provider' : 'Client' }}
                  </span>
                  <span class="text-xs px-1.5 py-0.5 rounded-md border" [ngClass]="statusCls(u.statusId)">
                    {{ statusLabel(u.statusId) }}
                  </span>
                </div>
              </div>
              <button (click)="openDrawer(u)"
                      class="p-1.5 text-white/30 hover:text-white/60 transition cursor-pointer">
                <lucide-icon [img]="Eye" [size]="16"></lucide-icon>
              </button>
            </div>
          }
        </div>

        <!-- Desktop table -->
        <div class="hidden sm:block overflow-x-auto">
          <table class="w-full text-sm">
            <thead>
              <tr class="border-b border-white/5">
                <th class="text-left text-white/30 text-xs font-medium px-5 py-3">User</th>
                <th class="text-left text-white/30 text-xs font-medium px-4 py-3">Role</th>
                <th class="text-left text-white/30 text-xs font-medium px-4 py-3">Status</th>
                <th class="text-left text-white/30 text-xs font-medium px-4 py-3">Joined</th>
                <th class="text-right text-white/30 text-xs font-medium px-5 py-3">Actions</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-white/4">
              @for (u of filtered(); track u.id) {
                <tr class="hover:bg-white/2 transition">
                  <td class="px-5 py-3.5">
                    <div class="flex items-center gap-3">
                      <div class="w-8 h-8 rounded-full bg-gradient-to-br flex items-center justify-center text-xs font-bold text-white flex-shrink-0"
                           [ngClass]="avatarColor(u.name)">{{ initials(u.name) }}</div>
                      <div class="min-w-0">
                        <p class="text-white/80 font-medium truncate">{{ u.name }}</p>
                        <p class="text-white/30 text-xs truncate">{{ u.email }}</p>
                      </div>
                    </div>
                  </td>
                  <td class="px-4 py-3.5">
                    <span class="text-xs px-2 py-0.5 rounded-md border whitespace-nowrap"
                          [ngClass]="u.role === 'service_provider' ? 'bg-[#14F1C6]/10 text-[#14F1C6] border-[#14F1C6]/20' : 'bg-[#3B82F6]/10 text-[#3B82F6] border-[#3B82F6]/20'">
                      {{ u.role === 'service_provider' ? 'Provider' : 'Client' }}
                    </span>
                  </td>
                  <td class="px-4 py-3.5">
                    <span class="text-xs px-2 py-0.5 rounded-md border" [ngClass]="statusCls(u.statusId)">
                      {{ statusLabel(u.statusId) }}
                    </span>
                  </td>
                  <td class="px-4 py-3.5 text-white/40 text-xs whitespace-nowrap">
                    {{ u.created_at | date:'d MMM yyyy' }}
                  </td>
                  <td class="px-5 py-3.5 text-right">
                    <div class="flex items-center justify-end gap-1.5">
                      <button (click)="openDrawer(u)"
                              class="p-1.5 rounded-lg text-white/30 hover:text-[#3B82F6] hover:bg-[#3B82F6]/10 transition cursor-pointer" title="View">
                        <lucide-icon [img]="Eye" [size]="13"></lucide-icon>
                      </button>
                      @if (u.statusId !== 4) {
                        <button (click)="deactivate(u)"
                                class="p-1.5 rounded-lg text-white/30 hover:text-red-400 hover:bg-red-500/10 transition cursor-pointer" title="Deactivate">
                          <lucide-icon [img]="UserX" [size]="13"></lucide-icon>
                        </button>
                      } @else {
                        <button (click)="activate(u)"
                                class="p-1.5 rounded-lg text-white/30 hover:text-emerald-400 hover:bg-emerald-500/10 transition cursor-pointer" title="Reactivate">
                          <lucide-icon [img]="UserCheck" [size]="13"></lucide-icon>
                        </button>
                      }
                    </div>
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>

        <!-- Footer count -->
        <div class="px-5 py-3 border-t border-white/5">
          <p class="text-white/30 text-xs">Showing {{ filtered().length }} of {{ users().length }} users</p>
        </div>
      }

    </div>
  `,
})
export class UsersListComponent implements OnInit {
  private userService = inject(UserService);

  readonly Search = Search;
  readonly Eye = Eye;
  readonly UserX = UserX;
  readonly UserCheck = UserCheck;
  readonly X = X;
  readonly Mail = Mail;
  readonly Phone = Phone;
  readonly MapPin = MapPin;
  readonly Calendar = Calendar;
  readonly Shield = Shield;
  readonly UserIcon = UserIcon;

  readonly roleTabs = [
    { id: 'all' as RoleFilter,              label: 'All'       },
    { id: 'client' as RoleFilter,           label: 'Clients'   },
    { id: 'service_provider' as RoleFilter, label: 'Providers' },
  ];

  users = signal<User[]>([]);
  loading = signal(true);
  saving = signal(false);
  searchQuery = '';
  roleFilter = signal<RoleFilter>('all');
  drawerOpen = false;
  selectedUser: User | null = null;

  filtered = computed(() => {
    let list = this.users();
    const role = this.roleFilter();
    if (role !== 'all') list = list.filter(u => u.role === role);
    const q = this.searchQuery.toLowerCase();
    if (q) list = list.filter(u =>
      u.name?.toLowerCase().includes(q) || u.email?.toLowerCase().includes(q)
    );
    return list;
  });

  ngOnInit() {
    this.load();
  }

  load() {
    this.loading.set(true);
    this.userService.users().subscribe({
      next: (users) => {
        this.users.set(users ?? []);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  countForTab(role: RoleFilter): number {
    if (role === 'all') return this.users().length;
    return this.users().filter(u => u.role === role).length;
  }

  openDrawer(u: User) {
    this.selectedUser = u;
    this.drawerOpen = true;
  }

  closeDrawer() {
    this.drawerOpen = false;
    this.selectedUser = null;
  }

  activate(u: User) {
    this.saving.set(true);
    this.userService.updateStatus(u.id, 1).subscribe({
      next: () => {
        this.users.update(list => list.map(x => x.id === u.id ? { ...x, statusId: 1 } : x));
        if (this.selectedUser?.id === u.id) this.selectedUser = { ...u, statusId: 1 };
        this.saving.set(false);
      },
      error: () => this.saving.set(false),
    });
  }

  deactivate(u: User) {
    this.saving.set(true);
    this.userService.updateStatus(u.id, 4).subscribe({
      next: () => {
        this.users.update(list => list.map(x => x.id === u.id ? { ...x, statusId: 4 } : x));
        if (this.selectedUser?.id === u.id) this.selectedUser = { ...u, statusId: 4 };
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

  statusLabel(statusId: number): string {
    const map: Record<number, string> = { 1: 'Active', 2: 'Inactive', 3: 'Pending', 4: 'Blocked' };
    return map[statusId] ?? 'Unknown';
  }

  statusCls(statusId: number): string {
    const map: Record<number, string> = {
      1: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/20',
      2: 'bg-white/5 text-white/30 border-white/10',
      3: 'bg-amber-500/15 text-amber-400 border-amber-500/20',
      4: 'bg-red-500/15 text-red-400 border-red-500/20',
    };
    return map[statusId] ?? map[2];
  }
}
