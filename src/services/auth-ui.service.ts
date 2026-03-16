import { Injectable, signal } from '@angular/core';

export type AuthTab = 'login' | 'signup';

@Injectable({ providedIn: 'root' })
export class AuthUiService {
  isOpen = signal(false);
  activeTab = signal<AuthTab>('login');
  /** When set, successful auth navigates here instead of the dashboard. */
  returnUrl = signal<string | null>(null);

  open(tab: AuthTab = 'login', returnUrl: string | null = null) {
    this.activeTab.set(tab);
    this.returnUrl.set(returnUrl);
    this.isOpen.set(true);
  }

  close() {
    this.isOpen.set(false);
  }

  switchTab(tab: AuthTab) {
    this.activeTab.set(tab);
  }

  toggle() {
    this.isOpen.update(v => !v);
  }
}
