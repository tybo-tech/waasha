import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink, RouterLinkActive, RouterOutlet, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs/operators';
import {
  LucideAngularModule,
  LayoutDashboard, Briefcase, Calendar, Settings, Menu, Bell, LogOut,
} from 'lucide-angular';
import { UserService } from '../../../services/user.service';

@Component({
  selector: 'app-provider-shell',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive, RouterOutlet, LucideAngularModule],
  template: `
<div class="flex h-screen overflow-hidden" style="background-color:#0B0F14">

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
      <span class="text-[10px] font-semibold tracking-widest text-white/30 uppercase mt-0.5">Provider</span>
    </div>

    <!-- Nav -->
    <nav class="flex-1 overflow-y-auto px-3 py-4 space-y-0.5">
      @for (item of navItems; track item.route) {
        <a [routerLink]="item.route"
           routerLinkActive="bg-[#14F1C6]/10 text-[#14F1C6] border border-[#14F1C6]/20"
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
        <div class="w-8 h-8 rounded-full bg-gradient-to-br from-[#14F1C6] to-[#3B82F6] flex items-center justify-center text-xs font-bold text-white flex-shrink-0">
          {{ initials }}
        </div>
        <div class="min-w-0">
          <p class="text-white/80 text-sm font-medium truncate">{{ currentUser?.name || 'Provider' }}</p>
          <p class="text-white/30 text-xs truncate">Service Provider</p>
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
      <button class="relative p-2 rounded-xl text-white/40 hover:text-white/70 hover:bg-white/5 transition cursor-pointer">
        <lucide-icon [img]="Bell" [size]="18"></lucide-icon>
        <span class="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-[#14F1C6]"></span>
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

  sidebarOpen = signal(false);

  navItems = [
    { route: '/provider',          label: 'Overview',    icon: LayoutDashboard, exact: true  },
    { route: '/provider/services', label: 'My Services', icon: Briefcase,       exact: false },
    { route: '/provider/bookings', label: 'Bookings',    icon: Calendar,        exact: false },
    { route: '/provider/settings', label: 'Settings',    icon: Settings,        exact: false },
  ] as const;

  private urlTitles: Record<string, string> = {
    '/provider':          'Overview',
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
    return this.urlTitles[clean] ?? 'Provider';
  }

  get currentUser() { return this.userService.getUser; }

  get initials(): string {
    const name = this.currentUser?.name ?? '';
    return name.split(' ').map((w: string) => w[0]).slice(0, 2).join('').toUpperCase() || 'P';
  }

  logout() {
    this.userService.logout();
    this.router.navigate(['/']);
  }
}
