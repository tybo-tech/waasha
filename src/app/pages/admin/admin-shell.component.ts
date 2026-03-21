import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink, RouterLinkActive, RouterOutlet, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs/operators';
import {
  LucideAngularModule,
  LayoutDashboard, Users, Building2, Tag, Calendar, Layers, Settings2, CreditCard,
  Menu, Bell, LogOut,
} from 'lucide-angular';
import { UserService } from '../../../services/user.service';

@Component({
  selector: 'app-admin-shell',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive, RouterOutlet, LucideAngularModule],
  template: `
<div class="flex h-screen overflow-hidden" style="background-color:#0B0F14">

  <!-- Mobile overlay -->
  @if (sidebarOpen()) {
    <div class="fixed inset-0 z-40 bg-black/60 lg:hidden" (click)="sidebarOpen.set(false)"></div>
  }

  <!-- Sidebar -->
  <aside class="fixed inset-y-0 left-0 z-50 flex flex-col w-64 border-r border-white/5 transition-transform duration-200 lg:static lg:translate-x-0"
         style="background-color:#121821"
         [ngClass]="sidebarOpen() ? 'translate-x-0' : '-translate-x-full'">

    <!-- Logo -->
    <div class="flex items-center gap-3 px-5 h-16 border-b border-white/5 flex-shrink-0">
      <a routerLink="/">
        <img src="/logo.png" alt="Waasha" class="h-8 w-auto object-contain">
      </a>
      <span class="text-[10px] font-semibold tracking-widest text-white/30 uppercase mt-0.5">Admin</span>
    </div>

    <!-- Nav -->
    <nav class="flex-1 overflow-y-auto px-3 py-4 space-y-0.5">
      @for (item of navItems; track item.route) {
        <a [routerLink]="item.route"
           routerLinkActive="bg-[#3B82F6]/10 text-[#3B82F6] border border-[#3B82F6]/20"
           [routerLinkActiveOptions]="{ exact: item.exact }"
           [class]="'w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 cursor-pointer text-white/50 hover:text-white/80 hover:bg-white/4'"
           (click)="sidebarOpen.set(false)">
          <lucide-icon [img]="item.icon" [size]="17" class="flex-shrink-0"></lucide-icon>
          {{ item.label }}
        </a>
      }
    </nav>

    <!-- User + Logout -->
    <div class="border-t border-white/5 p-4 space-y-1 flex-shrink-0">
      <div class="flex items-center gap-3 px-2 py-2 rounded-xl">
        <div class="w-8 h-8 rounded-full bg-gradient-to-br from-[#3B82F6] to-[#7C5CFF] flex items-center justify-center text-xs font-bold text-white flex-shrink-0">A</div>
        <div class="min-w-0">
          <p class="text-white/80 text-sm font-medium truncate">Admin</p>
          <p class="text-white/30 text-xs truncate">Platform Admin</p>
        </div>
      </div>
      <button (click)="logout()"
              class="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-sm text-white/40 hover:text-red-400 hover:bg-red-500/8 transition cursor-pointer">
        <lucide-icon [img]="LogOut" [size]="15"></lucide-icon>
        Sign out
      </button>
    </div>
  </aside>

  <!-- Main -->
  <div class="flex-1 flex flex-col overflow-hidden">

    <!-- Topbar -->
    <header class="flex items-center gap-4 px-4 sm:px-6 h-16 border-b border-white/5 flex-shrink-0" style="background-color:#121821">
      <button (click)="sidebarOpen.set(true)"
              class="lg:hidden p-2 rounded-xl text-white/40 hover:text-white/70 hover:bg-white/5 transition cursor-pointer">
        <lucide-icon [img]="Menu" [size]="20"></lucide-icon>
      </button>
      <h1 class="text-white/80 font-semibold text-base flex-1">{{ pageTitle() }}</h1>
      <div class="flex items-center gap-2">
        <button class="relative p-2 rounded-xl text-white/40 hover:text-white/70 hover:bg-white/5 transition cursor-pointer">
          <lucide-icon [img]="Bell" [size]="18"></lucide-icon>
          <span class="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-[#EF4444]"></span>
        </button>
      </div>
    </header>

    <!-- Scrollable content -->
    <main class="flex-1 overflow-y-auto p-4 sm:p-6">
      <router-outlet></router-outlet>
    </main>

  </div>
</div>
  `,
})
export class AdminShellComponent {
  private userService = inject(UserService);
  private router = inject(Router);

  readonly Menu = Menu;
  readonly Bell = Bell;
  readonly LogOut = LogOut;

  sidebarOpen = signal(false);

  navItems = [
    { route: '/admin',                       label: 'Overview',               icon: LayoutDashboard, exact: true  },
    { route: '/admin/users',                 label: 'Users',                  icon: Users,           exact: false },
    { route: '/admin/providers',             label: 'Providers',              icon: Building2,       exact: false },
    { route: '/admin/categories',            label: 'Categories',             icon: Tag,             exact: false },
    { route: '/admin/services',              label: 'Services',               icon: Layers,          exact: false },
    { route: '/admin/bookings',              label: 'Bookings',               icon: Calendar,        exact: false },
    { route: '/admin/website-settings',      label: 'Website Settings',       icon: Settings2,       exact: false },
    { route: '/admin/payment-settings',      label: 'Payment Settings',       icon: CreditCard,      exact: false },
    { route: '/admin/notification-settings', label: 'Notification Settings',  icon: Bell,            exact: false },
  ] as const;

  private urlTitles: Record<string, string> = {
    '/admin':                         'Overview',
    '/admin/users':                   'User Management',
    '/admin/providers':               'Provider Verification',
    '/admin/categories':              'Categories',
    '/admin/services':                'Services',
    '/admin/bookings':                'Bookings',
    '/admin/payment-settings':        'Payment Settings',
    '/admin/notification-settings':   'Notification Settings',
    '/admin/website-settings':        'Website Settings',
  };

  pageTitle = signal(this.titleFromUrl(this.router.url));

  constructor() {
    this.router.events.pipe(
      filter(e => e instanceof NavigationEnd),
    ).subscribe(e => {
      const url = (e as NavigationEnd).urlAfterRedirects;
      this.pageTitle.set(this.titleFromUrl(url));
    });
  }

  private titleFromUrl(url: string): string {
    const clean = url.split('?')[0];
    // Provider detail: /admin/providers/123
    if (/^\/admin\/providers\/\d+/.test(clean)) return 'Provider Detail';
    return this.urlTitles[clean] ?? 'Admin';
  }

  logout() {
    this.userService.logout();
    this.router.navigate(['/']);
  }
}
