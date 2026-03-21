import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { LucideAngularModule, Bell, Mail, Check, AlertCircle, Info } from 'lucide-angular';
import { CompanySettingsService } from '../../../services/company-settings.service';

@Component({
  selector: 'app-notification-settings',
  standalone: true,
  imports: [CommonModule, FormsModule, LucideAngularModule],
  template: `
<div class="space-y-6">

  <!-- Header -->
  <div class="flex items-center gap-3">
    <div class="w-10 h-10 rounded-xl bg-[#3B82F6]/10 flex items-center justify-center">
      <lucide-icon [img]="Bell" [size]="20" class="text-[#3B82F6]"></lucide-icon>
    </div>
    <div>
      <h1 class="text-white/90 text-xl font-bold">Notification Settings</h1>
      <p class="text-white/40 text-xs mt-0.5">Configure email notifications for bookings and status changes</p>
    </div>
  </div>

  <!-- Info banner -->
  <div class="flex items-start gap-3 px-4 py-3 rounded-xl border border-blue-500/20 bg-blue-500/5">
    <lucide-icon [img]="Info" [size]="16" class="text-blue-400 flex-shrink-0 mt-0.5"></lucide-icon>
    <div class="text-xs text-blue-400/90 leading-relaxed">
      <p class="mb-1.5 font-semibold">Automatic Email Notifications</p>
      <p class="text-blue-400/70">Emails will be sent automatically when customers create bookings and when booking status changes. Provider and customer emails are sent to their registered user email addresses.</p>
    </div>
  </div>

  <!-- Settings form -->
  <div class="rounded-2xl border border-white/5 overflow-hidden" style="background-color:#121821">

    <div class="px-6 py-4 border-b border-white/5">
      <h2 class="text-white/80 font-semibold text-sm">Administrator Email</h2>
      <p class="text-white/30 text-xs mt-1">Email address for receiving booking notifications</p>
    </div>

    <div class="p-6 space-y-5">

      <!-- Admin Email -->
      <div class="space-y-2">
        <label class="text-white/60 text-xs font-medium flex items-center gap-2">
          <lucide-icon [img]="Mail" [size]="12"></lucide-icon>
          Administrator Email Address
        </label>
        <input
          type="email"
          [(ngModel)]="adminEmail"
          placeholder="admin@example.com"
          class="w-full px-4 py-2.5 rounded-xl border border-white/10 text-white/90 text-sm focus:outline-none focus:border-[#3B82F6]/40 transition placeholder-white/20"
          style="background-color:#0B0F14">
        <p class="text-white/30 text-xs">This email will receive notifications for new bookings and status changes</p>
      </div>

      <!-- Notification Toggles -->
      <div class="space-y-3 pt-4 border-t border-white/5">
        <p class="text-white/60 text-xs font-medium uppercase tracking-wider">Notification Types</p>

        <!-- New Booking Notification -->
        <label class="flex items-start gap-3 cursor-pointer group">
          <div class="relative flex-shrink-0 mt-0.5">
            <input
              type="checkbox"
              [(ngModel)]="notifyOnNewBooking"
              class="peer sr-only">
            <div class="w-10 h-6 rounded-full border transition"
                 [ngClass]="notifyOnNewBooking
                   ? 'bg-[#3B82F6] border-[#3B82F6]'
                   : 'bg-white/5 border-white/10'">
            </div>
            <div class="absolute top-1 left-1 w-4 h-4 bg-white rounded-full transition-transform"
                 [ngClass]="notifyOnNewBooking ? 'translate-x-4' : 'translate-x-0'">
            </div>
          </div>
          <div class="flex-1">
            <p class="text-white/80 text-sm font-medium">New Booking Notifications</p>
            <p class="text-white/40 text-xs mt-0.5">Send email when a customer creates a new booking</p>
          </div>
        </label>

        <!-- Status Change Notification -->
        <label class="flex items-start gap-3 cursor-pointer group">
          <div class="relative flex-shrink-0 mt-0.5">
            <input
              type="checkbox"
              [(ngModel)]="notifyOnStatusChange"
              class="peer sr-only">
            <div class="w-10 h-6 rounded-full border transition"
                 [ngClass]="notifyOnStatusChange
                   ? 'bg-[#3B82F6] border-[#3B82F6]'
                   : 'bg-white/5 border-white/10'">
            </div>
            <div class="absolute top-1 left-1 w-4 h-4 bg-white rounded-full transition-transform"
                 [ngClass]="notifyOnStatusChange ? 'translate-x-4' : 'translate-x-0'">
            </div>
          </div>
          <div class="flex-1">
            <p class="text-white/80 text-sm font-medium">Status Change Notifications</p>
            <p class="text-white/40 text-xs mt-0.5">Send email to admin, provider, and customer when booking status changes</p>
          </div>
        </label>
      </div>

      <!-- Save button -->
      <div class="pt-4">
        <button
          (click)="save()"
          [disabled]="saving()"
          class="w-full sm:w-auto px-6 py-2.5 rounded-xl font-semibold text-sm transition flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
          [ngClass]="saved()
            ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
            : 'bg-[#3B82F6] text-white hover:bg-[#3B82F6]/90 border border-[#3B82F6]'">
          <lucide-icon [img]="saved() ? Check : Bell" [size]="16"></lucide-icon>
          {{ saving() ? 'Saving...' : saved() ? 'Settings Saved!' : 'Save Notification Settings' }}
        </button>
      </div>

      <!-- Error message -->
      @if (error()) {
        <div class="flex items-start gap-2.5 px-4 py-3 rounded-xl border border-red-500/20 bg-red-500/5">
          <lucide-icon [img]="AlertCircle" [size]="16" class="text-red-400 flex-shrink-0 mt-0.5"></lucide-icon>
          <p class="text-red-400 text-sm">{{ error() }}</p>
        </div>
      }

    </div>
  </div>

</div>
  `,
})
export class NotificationSettingsComponent implements OnInit {
  private settingsService = inject(CompanySettingsService);

  readonly Bell = Bell;
  readonly Mail = Mail;
  readonly Check = Check;
  readonly AlertCircle = AlertCircle;
  readonly Info = Info;

  saving = signal(false);
  saved = signal(false);
  error = signal('');

  adminEmail = '';
  notifyOnNewBooking = true;
  notifyOnStatusChange = true;

  ngOnInit() {
    // Load current settings
    setTimeout(() => {
      const settings = this.settingsService.settings();
      this.adminEmail = settings.adminEmail || '';
      this.notifyOnNewBooking = settings.notifyOnNewBooking ?? true;
      this.notifyOnStatusChange = settings.notifyOnStatusChange ?? true;
    }, 100);
  }

  save() {
    if (!this.adminEmail.trim()) {
      this.error.set('Administrator email is required');
      return;
    }

    // Basic email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(this.adminEmail)) {
      this.error.set('Please enter a valid email address');
      return;
    }

    this.error.set('');
    this.saving.set(true);
    this.saved.set(false);

    const currentSettings = this.settingsService.settings();
    const updatedSettings = {
      ...currentSettings,
      adminEmail: this.adminEmail.trim(),
      notifyOnNewBooking: this.notifyOnNewBooking,
      notifyOnStatusChange: this.notifyOnStatusChange,
    };

    this.settingsService.save(updatedSettings).subscribe({
      next: () => {
        this.saving.set(false);
        this.saved.set(true);
        setTimeout(() => this.saved.set(false), 3000);
      },
      error: (err) => {
        this.saving.set(false);
        this.error.set('Failed to save settings. Please try again.');
        console.error('Save error:', err);
      },
    });
  }
}
