import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { LucideAngularModule, Save, Loader, Camera } from 'lucide-angular';
import { UserService } from '../../../../services/user.service';
import { UploadService } from '../../../../shared/upload-input/UploadService';
import { User } from '../../../../models/User';

@Component({
  selector: 'app-customer-profile',
  standalone: true,
  imports: [CommonModule, FormsModule, LucideAngularModule],
  template: `
    <div class="max-w-2xl space-y-5">

      <!-- Avatar card -->
      <div class="rounded-2xl border border-white/5 p-6" style="background-color:#121821">
        <p class="text-white/50 text-xs font-semibold uppercase tracking-widest mb-4">Profile Picture</p>
        <input type="file" #picInput (change)="onPicChange(picInput.files)" accept="image/*" class="hidden">
        <div class="flex items-center gap-5">
          <div class="relative w-20 h-20 flex-shrink-0">
            @if (form.profile_image_url) {
              <img [src]="form.profile_image_url" class="w-20 h-20 rounded-2xl object-cover border border-white/10" alt="Profile">
            } @else {
              <div class="w-20 h-20 rounded-2xl bg-gradient-to-br from-[#7C5CFF] to-[#3B82F6] flex items-center justify-center text-2xl font-bold text-white">
                {{ initials }}
              </div>
            }
            <button (click)="picInput.click()"
                    class="absolute -bottom-2 -right-2 w-7 h-7 rounded-full bg-[#7C5CFF] flex items-center justify-center border-2 border-[#121821] cursor-pointer hover:bg-[#6d4fe0] transition">
              <lucide-icon [img]="Camera" [size]="12" class="text-white"></lucide-icon>
            </button>
          </div>
          <div>
            <p class="text-white/80 font-semibold" style="font-family:'Sora',sans-serif">{{ form.name || 'Your Name' }}</p>
            <p class="text-white/30 text-xs mb-2">Waasha Customer</p>
            @if (picUploading) {
              <p class="text-[#7C5CFF] text-xs">Uploading…</p>
            } @else {
              <button (click)="picInput.click()" class="text-[#7C5CFF] text-xs hover:text-purple-300 transition cursor-pointer">
                {{ form.profile_image_url ? 'Change photo' : 'Upload photo' }}
              </button>
            }
          </div>
        </div>
      </div>

      <!-- Personal info -->
      <div class="rounded-2xl border border-white/5 p-6 space-y-4" style="background-color:#121821">
        <p class="text-white/50 text-xs font-semibold uppercase tracking-widest border-b border-white/5 pb-3">Personal Information</p>
        <div class="grid sm:grid-cols-2 gap-4">
          <div>
            <label class="text-white/40 text-xs font-medium block mb-1.5">Full Name</label>
            <input [(ngModel)]="form.name" placeholder="Your full name"
                   class="w-full bg-[#0B0F14] border border-white/8 rounded-xl px-4 py-2.5 text-white/70 text-sm placeholder-white/20 outline-none focus:border-[#7C5CFF]/40 transition">
          </div>
          <div>
            <label class="text-white/40 text-xs font-medium block mb-1.5">Email</label>
            <input [(ngModel)]="form.email" type="email" placeholder="your@email.com"
                   class="w-full bg-[#0B0F14] border border-white/8 rounded-xl px-4 py-2.5 text-white/70 text-sm placeholder-white/20 outline-none focus:border-[#7C5CFF]/40 transition">
          </div>
          <div>
            <label class="text-white/40 text-xs font-medium block mb-1.5">Phone</label>
            <input [(ngModel)]="form.phone" placeholder="+27 XX XXX XXXX"
                   class="w-full bg-[#0B0F14] border border-white/8 rounded-xl px-4 py-2.5 text-white/70 text-sm placeholder-white/20 outline-none focus:border-[#7C5CFF]/40 transition">
          </div>
          <div>
            <label class="text-white/40 text-xs font-medium block mb-1.5">Gender</label>
            <select [(ngModel)]="form.gender"
                    class="w-full bg-[#0B0F14] border border-white/8 rounded-xl px-4 py-2.5 text-white/70 text-sm outline-none focus:border-[#7C5CFF]/40 transition cursor-pointer">
              <option value="">Prefer not to say</option>
              <option value="male">Male</option>
              <option value="female">Female</option>
              <option value="non_binary">Non-binary</option>
              <option value="other">Other</option>
            </select>
          </div>
          <div class="sm:col-span-2">
            <label class="text-white/40 text-xs font-medium block mb-1.5">Date of Birth</label>
            <input [(ngModel)]="form.date_of_birth" type="date"
                   class="w-full bg-[#0B0F14] border border-white/8 rounded-xl px-4 py-2.5 text-white/70 text-sm outline-none focus:border-[#7C5CFF]/40 transition cursor-pointer"
                   style="color-scheme: dark">
          </div>
        </div>
      </div>

      <!-- Address -->
      <div class="rounded-2xl border border-white/5 p-6 space-y-4" style="background-color:#121821">
        <div class="border-b border-white/5 pb-3">
          <p class="text-white/50 text-xs font-semibold uppercase tracking-widest">Address</p>
          <p class="text-white/25 text-xs mt-0.5">Used to calculate travel fees from service providers</p>
        </div>
        <div>
          <label class="text-white/40 text-xs font-medium block mb-1.5">Street Address</label>
          <input [(ngModel)]="form.address" placeholder="123 Main Street"
                 class="w-full bg-[#0B0F14] border border-white/8 rounded-xl px-4 py-2.5 text-white/70 text-sm placeholder-white/20 outline-none focus:border-[#7C5CFF]/40 transition">
        </div>
        <div class="grid sm:grid-cols-2 gap-4">
          <div>
            <label class="text-white/40 text-xs font-medium block mb-1.5">Complex / Building <span class="text-white/20">(optional)</span></label>
            <input [(ngModel)]="form.complex_name" placeholder="Unit 4, Sunset Complex"
                   class="w-full bg-[#0B0F14] border border-white/8 rounded-xl px-4 py-2.5 text-white/70 text-sm placeholder-white/20 outline-none focus:border-[#7C5CFF]/40 transition">
          </div>
          <div>
            <label class="text-white/40 text-xs font-medium block mb-1.5">Suburb</label>
            <input [(ngModel)]="form.suburb" placeholder="Sandton"
                   class="w-full bg-[#0B0F14] border border-white/8 rounded-xl px-4 py-2.5 text-white/70 text-sm placeholder-white/20 outline-none focus:border-[#7C5CFF]/40 transition">
          </div>
          <div>
            <label class="text-white/40 text-xs font-medium block mb-1.5">City</label>
            <input [(ngModel)]="form.city" placeholder="Johannesburg"
                   class="w-full bg-[#0B0F14] border border-white/8 rounded-xl px-4 py-2.5 text-white/70 text-sm placeholder-white/20 outline-none focus:border-[#7C5CFF]/40 transition">
          </div>
          <div>
            <label class="text-white/40 text-xs font-medium block mb-1.5">Province</label>
            <select [(ngModel)]="form.province"
                    class="w-full bg-[#0B0F14] border border-white/8 rounded-xl px-4 py-2.5 text-white/70 text-sm outline-none focus:border-[#7C5CFF]/40 transition cursor-pointer">
              <option value="">Select province</option>
              <option>Gauteng</option>
              <option>Western Cape</option>
              <option>KwaZulu-Natal</option>
              <option>Eastern Cape</option>
              <option>Limpopo</option>
              <option>Mpumalanga</option>
              <option>North West</option>
              <option>Free State</option>
              <option>Northern Cape</option>
            </select>
          </div>
          <div>
            <label class="text-white/40 text-xs font-medium block mb-1.5">Postal Code</label>
            <input [(ngModel)]="form.postal_code" placeholder="2196"
                   class="w-full bg-[#0B0F14] border border-white/8 rounded-xl px-4 py-2.5 text-white/70 text-sm placeholder-white/20 outline-none focus:border-[#7C5CFF]/40 transition">
          </div>
          <div>
            <label class="text-white/40 text-xs font-medium block mb-1.5">Country</label>
            <input [(ngModel)]="form.country" placeholder="South Africa"
                   class="w-full bg-[#0B0F14] border border-white/8 rounded-xl px-4 py-2.5 text-white/70 text-sm placeholder-white/20 outline-none focus:border-[#7C5CFF]/40 transition">
          </div>
        </div>
      </div>

      <!-- Save -->
      <button (click)="save()"
              [disabled]="saving() || picUploading"
              class="w-full flex items-center justify-center gap-2 py-3 rounded-xl text-white text-sm font-semibold transition cursor-pointer disabled:opacity-60"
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
        <p class="text-emerald-400 text-sm text-center mt-1">{{ savedMsg() }}</p>
      }
    </div>
  `,
})
export class CustomerProfileComponent implements OnInit {
  private userService = inject(UserService);
  private uploadService = inject(UploadService);

  readonly Save = Save;
  readonly Loader = Loader;
  readonly Camera = Camera;

  saving = signal(false);
  savedMsg = signal('');
  picUploading = false;

  form = {
    name: '', email: '', phone: '', gender: '', date_of_birth: '',
    address: '', complex_name: '', suburb: '', city: '', province: '', postal_code: '', country: '',
    profile_image_url: '',
  };

  get initials(): string {
    return (this.form.name || '?').split(' ').map(w => w[0]).slice(0, 2).join('').toUpperCase();
  }

  ngOnInit() {
    const user = this.userService.getUser;
    if (user) {
      this.form = {
        name:              user.name              ?? '',
        email:             user.email             ?? '',
        phone:             user.phone             ?? '',
        gender:            user.gender            ?? '',
        date_of_birth:     user.date_of_birth     ?? '',
        address:           user.address           ?? '',
        complex_name:      user.complex_name      ?? '',
        suburb:            user.suburb            ?? '',
        city:              user.city              ?? '',
        province:          user.province          ?? '',
        postal_code:       user.postal_code       ?? '',
        country:           user.country           ?? '',
        profile_image_url: user.profile_image_url ?? '',
      };
    }
  }

  onPicChange(files: FileList | null) {
    if (!files?.length) return;
    this.picUploading = true;
    this.uploadService.onUpload(files, (url) => {
      this.form.profile_image_url = url;
      this.picUploading = false;
    });
  }

  save() {
    const user = this.userService.getUser;
    if (!user) return;
    this.saving.set(true);
    this.savedMsg.set('');
    const updated: User = { ...user, ...this.form };
    this.userService.save(updated).subscribe({
      next: (saved) => {
        this.userService.updateUserState(saved);
        this.saving.set(false);
        this.savedMsg.set('Profile updated!');
        setTimeout(() => this.savedMsg.set(''), 3000);
      },
      error: () => {
        this.saving.set(false);
        this.savedMsg.set('Failed to save. Please try again.');
      },
    });
  }
}
