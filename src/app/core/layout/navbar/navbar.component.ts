import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { UserService } from '../../../../services/user.service';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, CommonModule],
  template: `
    <nav class="navbar">
      <div class="container" style="display:flex;align-items:center;justify-content:space-between;width:100%;gap:1rem;min-height:64px">
        <a routerLink="/" aria-label="Waasha home" style="display:flex;align-items:center;text-decoration:none">
          <span style="font-size:2rem;font-weight:800;line-height:1;color:var(--primary)">Waasha</span>
        </a>

        <div style="display:flex;gap:8px;align-items:center;justify-content:flex-end">
          <a routerLink="/" routerLinkActive="active-link" [routerLinkActiveOptions]="{ exact: true }" class="btn btn-ghost nav-tab">Home</a>
          <a routerLink="/search" routerLinkActive="active-link" class="btn btn-ghost nav-tab">Find Services</a>

          <a *ngIf="!currentUser" routerLink="/login" class="btn btn-ghost nav-tab">Log In</a>

          <a *ngIf="currentUser" [routerLink]="dashboardLink" class="nav-user" title="Open dashboard">
            <span class="nav-user-avatar">{{ userInitial }}</span>
            <span class="nav-user-name">{{ userName }}</span>
          </a>
        </div>
      </div>
    </nav>
  `,
})
export class NavbarComponent {
  private readonly userService = inject(UserService);

  get currentUser() {
    return this.userService.getUser;
  }

  get userName(): string {
    return this.currentUser?.name || 'Account';
  }

  get userInitial(): string {
    const name = this.userName.trim();
    return name ? name.charAt(0).toUpperCase() : 'W';
  }

  get dashboardLink(): string {
    const role = this.currentUser?.role;
    if (role === 'admin' || role === 'super') {
      return '/admin-dashboard';
    }
    if (role === 'service_provider') {
      return '/provider-dashboard';
    }
    return '/dashboard';
  }
}
