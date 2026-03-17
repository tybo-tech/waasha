import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { LucideAngularModule, Save, Loader } from 'lucide-angular';
import { UserService } from '../../../../services/user.service';
import { User } from '../../../../models/User';

@Component({
  selector: 'app-customer-profile',
  standalone: true,
  imports: [CommonModule, FormsModule, LucideAngularModule],
  template: `
    <div class="max-w-lg space-y-4">
      <div class="rounded-2xl border border-white/5 p-6" style="background-color:#121821">

        <!-- Avatar -->
        <div class="flex items-center gap-4 mb-6">
          <div class="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#7C5CFF] to-[#3B82F6] flex items-center justify-center text-xl font-bold text-white">
            {{ initials }}
          </div>
          <div>
            <p class="text-white/80 font-semibold text-lg" style="font-family:'Sora',sans-serif">{{ form.name || 'Your Name' }}</p>
            <p class="text-white/30 text-sm">Waasha Customer</p>
          </div>
        </div>

        <!-- Fields -->
        <div class="space-y-4">
          <div>
            <label class="text-white/40 text-xs font-medium block mb-1.5">Full Name</label>
            <input [(ngModel)]="form.name" placeholder="Your full name"
                   class="w-full bg-[#0B0F14] border border-white/8 rounded-xl px-4 py-2.5 text-white/70 text-sm placeholder-white/20 outline-none focus:border-[#7C5CFF]/40 transition">
          </div>
          <div>
            <label class="text-white/40 text-xs font-medium block mb-1.5">Email</label>
            <input [(ngModel)]="form.email" placeholder="your@email.com" type="email"
                   class="w-full bg-[#0B0F14] border border-white/8 rounded-xl px-4 py-2.5 text-white/70 text-sm placeholder-white/20 outline-none focus:border-[#7C5CFF]/40 transition">
          </div>
          <div>
            <label class="text-white/40 text-xs font-medium block mb-1.5">Phone</label>
            <input [(ngModel)]="form.phone" placeholder="+27 XX XXX XXXX"
                   class="w-full bg-[#0B0F14] border border-white/8 rounded-xl px-4 py-2.5 text-white/70 text-sm placeholder-white/20 outline-none focus:border-[#7C5CFF]/40 transition">
          </div>
          <div>
            <label class="text-white/40 text-xs font-medium block mb-1.5">Address</label>
            <input [(ngModel)]="form.address" placeholder="Your city / neighbourhood"
                   class="w-full bg-[#0B0F14] border border-white/8 rounded-xl px-4 py-2.5 text-white/70 text-sm placeholder-white/20 outline-none focus:border-[#7C5CFF]/40 transition">
          </div>
        </div>

        <!-- Save -->
        <button (click)="save()"
                [disabled]="saving()"
                class="mt-5 w-full flex items-center justify-center gap-2 py-3 rounded-xl text-white text-sm font-semibold transition cursor-pointer disabled:opacity-60"
                style="background: linear-gradient(135deg,#7C5CFF,#3B82F6)">
          @if (saving()) {
            <lucide-icon [img]="Loader" [size]="16" class="animate-spin"></lucide-icon>
            Saving…
          } @else {
            <lucide-icon [img]="Save" [size]="16"></lucide-icon>
            Save Changes
          }
        </button>

        @if (savedMsg()) {
          <p class="text-emerald-400 text-sm text-center mt-2">{{ savedMsg() }}</p>
        }
      </div>
    </div>
  `,
})
export class CustomerProfileComponent implements OnInit {
  private userService = inject(UserService);

  readonly Save = Save;
  readonly Loader = Loader;

  saving = signal(false);
  savedMsg = signal('');

  form = { name: '', email: '', phone: '', address: '' };

  get initials(): string {
    return (this.form.name || '?').split(' ').map(w => w[0]).slice(0, 2).join('').toUpperCase();
  }

  ngOnInit() {
    const user = this.userService.getUser;
    if (user) {
      this.form = {
        name:    user.name    ?? '',
        email:   user.email   ?? '',
        phone:   user.phone   ?? '',
        address: user.address ?? '',
      };
    }
  }

  save() {
    const user = this.userService.getUser;
    if (!user) return;
    this.saving.set(true);
    this.savedMsg.set('');
    const updated: User = { ...user, ...this.form };
    this.userService.save(updated).subscribe({
      next: () => {
        this.saving.set(false);
        this.savedMsg.set('Profile updated successfully!');
        setTimeout(() => this.savedMsg.set(''), 3000);
      },
      error: () => {
        this.saving.set(false);
        this.savedMsg.set('Failed to save. Please try again.');
      },
    });
  }
}
