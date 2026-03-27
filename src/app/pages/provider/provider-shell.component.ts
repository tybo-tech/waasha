import { Component, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink, RouterLinkActive, RouterOutlet, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs/operators';
import {
  LucideAngularModule,
  LayoutDashboard, Briefcase, Calendar, Settings, Menu, Bell, LogOut, ChevronDown,
} from 'lucide-angular';
import { UserService } from '../../../services/user.service';
import { ProviderWorkspaceService } from './provider-workspace.service';

@Component({
  selector: 'app-provider-shell',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive, RouterOutlet, LucideAngularModule],
  template: `
<div class="flex h-screen overflow-hidden" style="background-color:#fbf8f1">

  @if (sidebarOpen()) {
    <div class="fixed inset-0 z-40 bg-black/60 lg:hidden" (click)="sidebarOpen.set(false)"></div>
  }

  <!-- Sidebar -->
    <aside class="fixed inset-y-0 left-0 z-50 flex flex-col w-64 border-r border-white/15 transition-transform duration-200 lg:static lg:translate-x-0"
      style="background-color:#1a5059"
         [ngClass]="sidebarOpen() ? 'translate-x-0' : '-translate-x-full'">

    <!-- Logo -->
    <div class="flex items-center gap-3 px-5 h-16 border-b border-white/12 flex-shrink-0">
      <a routerLink="/">
        <img src="/logov2.png" alt="Waasha" class="h-8 w-auto object-contain">
      </a>
      <span class="text-[10px] font-semibold tracking-widest text-white/60 uppercase mt-0.5">Waasha</span>
    </div>

    <!-- Nav -->
    <nav class="flex-1 overflow-y-auto px-3 py-4 space-y-0.5">
      @for (item of navItems; track item.route) {
        <a [routerLink]="item.route"
           routerLinkActive="bg-white/18 text-white border border-white/35"
           [routerLinkActiveOptions]="{ exact: item.exact }"
           [class]="'w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 cursor-pointer text-white/80 hover:text-white hover:bg-white/12'"
           (click)="sidebarOpen.set(false)">
          <lucide-icon [img]="item.icon" [size]="17" class="flex-shrink-0"></lucide-icon>
          {{ item.label }}
        </a>
      }
    </nav>

    <!-- User + Logout -->
    <div class="border-t border-white/12 p-4 space-y-1 flex-shrink-0">
      <div class="flex items-center gap-3 px-2 py-2 rounded-xl">
        <div class="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center text-xs font-bold text-white flex-shrink-0">
          {{ initials }}
        </div>
        <div class="min-w-0">
          <p class="text-white text-sm font-medium truncate">{{ currentUser?.name || 'Provider' }}</p>
          <p class="text-white/70 text-xs truncate">{{ providerTypeLabel }}</p>
          <p class="text-[#f4d67f] text-[11px] truncate mt-0.5">{{ pricingTierLabel }}</p>
        </div>
      </div>
      <button (click)="logout()"
              class="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-sm text-white/70 hover:text-white hover:bg-white/10 transition cursor-pointer">
        <lucide-icon [img]="LogOut" [size]="15"></lucide-icon>
        Sign out
      </button>
    </div>
  </aside>

  <!-- Main -->
  <div class="flex-1 flex flex-col overflow-hidden">

    <!-- Topbar -->
    <header class="flex items-center gap-3 px-4 sm:px-6 h-16 border-b border-white/12 flex-shrink-0" style="background-color:#0e7975">
      <button (click)="sidebarOpen.set(true)"
              class="lg:hidden p-2 rounded-xl text-white/75 hover:text-white hover:bg-white/12 transition cursor-pointer">
        <lucide-icon [img]="Menu" [size]="20"></lucide-icon>
      </button>
      <h1 class="text-white font-semibold text-base flex-1 truncate">{{ pageTitle() }}</h1>
      @if (isMultiLocationProvider) {
        <div class="relative">
          <button (click)="workspaceService.storeDropdownOpen.set(!workspaceService.storeDropdownOpen())"
                  class="flex items-center gap-1.5 max-w-[160px] px-3 py-1.5 rounded-xl text-white text-xs font-medium border border-white/25 hover:bg-white/12 transition">
            <span class="truncate">{{ selectedLocationLabel() }}</span>
            <lucide-icon [img]="ChevronDown" [size]="12" class="flex-shrink-0 opacity-70"></lucide-icon>
          </button>
          @if (workspaceService.storeDropdownOpen()) {
            <div class="fixed inset-0 z-40" (click)="workspaceService.storeDropdownOpen.set(false)"></div>
            <div class="absolute right-0 top-full mt-1.5 w-52 rounded-xl border border-[#eadfca] shadow-xl z-50 overflow-hidden" style="background:#ffffff">
              <div class="px-3 py-2 border-b border-[#eadfca]">
                <p class="text-[#849390] text-[10px] uppercase tracking-widest font-semibold">{{ businessName }}</p>
              </div>
              <button (click)="workspaceService.selectStore(null)"
                      class="w-full text-left px-4 py-2.5 text-sm transition hover:bg-[#f5f0e8]"
                      [ngClass]="workspaceService.selectedStoreId() === null ? 'text-[#0e7975] font-semibold' : 'text-[#526664]'">
                All / Overview
              </button>
              @if (workspaceService.stores().length > 0) {
                <div class="border-t border-[#eadfca]"></div>
                @for (store of workspaceService.stores(); track store.id) {
                  <button (click)="workspaceService.selectStore(store.id)"
                          class="w-full text-left px-4 py-2.5 text-sm transition hover:bg-[#f5f0e8]"
                          [ngClass]="workspaceService.selectedStoreId() === store.id ? 'text-[#0e7975] font-semibold' : 'text-[#526664]'">
                    {{ store.name }}
                  </button>
                }
              } @else {
                <p class="px-4 py-3 text-xs text-[#849390] italic">No {{ locationLabel }}s created yet.</p>
              }
            </div>
          }
        </div>
      }
      <button class="relative p-2 rounded-xl text-white/75 hover:text-white hover:bg-white/12 transition cursor-pointer">
        <lucide-icon [img]="Bell" [size]="18"></lucide-icon>
        <span class="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-[#f4d67f]"></span>
      </button>
    </header>

    <!-- Scrollable content -->
    <main class="flex-1 overflow-y-auto p-4 sm:p-6">
      <router-outlet></router-outlet>
    </main>

  </div>
</div>
  `,
})
export class ProviderShellComponent {
  private userService = inject(UserService);
  private router = inject(Router);

  readonly Menu = Menu;
  readonly Bell = Bell;
  readonly LogOut = LogOut;
  readonly ChevronDown = ChevronDown;
  workspaceService = inject(ProviderWorkspaceService);

  sidebarOpen = signal(false);

  navItems = [
    { route: '/provider',          label: 'Dashboard',   icon: LayoutDashboard, exact: true  },
    { route: '/provider/services', label: 'My Services', icon: Briefcase,       exact: false },
    { route: '/provider/bookings', label: 'Bookings',    icon: Calendar,        exact: false },
    { route: '/provider/settings', label: 'Settings',    icon: Settings,        exact: false },
  ] as const;

  private urlTitles: Record<string, string> = {
    '/provider':          'Dashboard',
    '/provider/services': 'My Services',
    '/provider/bookings': 'Bookings',
    '/provider/settings': 'Settings',
  };

  pageTitle = signal(this.titleFromUrl(this.router.url));

  constructor() {
    this.router.events.pipe(
      filter(e => e instanceof NavigationEnd),
    ).subscribe(e => {
      this.pageTitle.set(this.titleFromUrl((e as NavigationEnd).urlAfterRedirects));
    });
  }

  private titleFromUrl(url: string): string {
    const clean = url.split('?')[0];
    return this.urlTitles[clean] ?? 'Dashboard';
  }

  get currentUser() { return this.userService.getUser; }

  get providerTypeLabel(): string {
    const providerType = this.currentUser?.metadata?.provider_type;
    switch (providerType) {
      case 'training_center':
        return 'Training Center';
      case 'salon':
        return 'Registered Business';
      default:
        return 'Independent Provider';
    }
  }

  get pricingTierLabel(): string {
    const providerType = this.currentUser?.metadata?.provider_type;
    switch (providerType) {
      case 'training_center':
        return 'Academy Plan · 20%';
      case 'salon':
        return 'Business Plan · 23%';
      default:
        return 'Solo Plan · 25%';
    }
  }

  get initials(): string {
    const name = this.currentUser?.name ?? '';
    return name.split(' ').map((w: string) => w[0]).slice(0, 2).join('').toUpperCase() || 'P';
  }

  logout() {
    this.userService.logout();
    this.router.navigate(['/']);
  }

  get isMultiLocationProvider(): boolean {
    const pt = this.currentUser?.metadata?.provider_type;
    return pt === 'training_center' || pt === 'salon';
  }

  get businessName(): string {
    return this.currentUser?.metadata?.business_name || this.currentUser?.name || 'My Business';
  }

  get locationLabel(): string {
    return this.currentUser?.metadata?.provider_type === 'training_center' ? 'Store' : 'Branch';
  }

  selectedLocationLabel = computed(() => {
    const selected = this.workspaceService.selectedStore();
    return selected?.name ?? (this.currentUser?.metadata?.business_name || this.currentUser?.name || 'All Locations');
  });
}
