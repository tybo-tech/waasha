import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { LucideAngularModule, MapPin, Car, Home, DollarSign, Save, CheckCircle, UploadCloud, Briefcase } from 'lucide-angular';
import { UserService } from '../../../../services/user.service';
import { UploadService } from '../../../../shared/upload-input/UploadService';
import { User } from '../../../../models/User';
import { TravelMode } from '../../../../models/service.model';

@Component({
  selector: 'app-provider-settings',
  standalone: true,
  imports: [CommonModule, FormsModule, LucideAngularModule],
  template: `
<div class="max-w-2xl space-y-6">

  <!-- Header -->
  <div>
    <h2 class="text-[#173634] font-semibold">Provider Settings</h2>
    <p class="text-[#849390] text-xs mt-0.5">Configure your service area and business details</p>
  </div>

  <!-- Profile -->
    <div class="rounded-2xl border border-[#eadfca] p-6 space-y-5" style="background-color:#ffffff">
      <p class="text-[#5f6d6c] text-xs font-semibold uppercase tracking-widest border-b border-[#eadfca] pb-3">Profile</p>
      <input type="file" #picInput (change)="onProfilePicChange(picInput.files)" accept="image/*" class="hidden">
      <div class="flex items-center gap-5">
        <div class="relative w-20 h-20 flex-shrink-0">
          @if (form.profile_image_url) {
            <img [src]="form.profile_image_url" class="w-20 h-20 rounded-2xl object-cover border border-[#e7dcc7]" alt="Profile">
          } @else {
            <div class="w-20 h-20 rounded-2xl bg-gradient-to-br from-[#14F1C6] to-[#3B82F6] flex items-center justify-center text-2xl font-bold text-white">
              {{ initials }}
            </div>
          }
          <button type="button" (click)="picInput.click()"
                  class="absolute -bottom-2 -right-2 w-7 h-7 rounded-full bg-[#14F1C6] flex items-center justify-center border-2 border-[#ffffff] cursor-pointer hover:opacity-80 transition">
            <lucide-icon [img]="UploadCloud" [size]="11" class="text-black"></lucide-icon>
          </button>
        </div>
        <div class="flex-1 min-w-0">
          <p class="text-[#173634] font-semibold truncate" style="font-family:'Sora',sans-serif">{{ form.name || 'Provider Name' }}</p>
          <p class="text-[#849390] text-xs mb-2">{{ form.business_name || 'Service Provider' }}</p>
          @if (profileUploading) {
            <p class="text-[#0e7975] text-xs">Uploading…</p>
          } @else {
            <button type="button" (click)="picInput.click()" class="text-[#0e7975] text-xs hover:opacity-70 transition cursor-pointer">
              {{ form.profile_image_url ? 'Change photo' : 'Upload photo' }}
            </button>
          }
        </div>
      </div>
      <div class="grid sm:grid-cols-2 gap-4 pt-1">
        <div>
          <label class="text-[#708381] text-xs font-medium block mb-1.5">Full Name</label>
          <input type="text" [(ngModel)]="form.name" placeholder="Your full name"
                 class="w-full px-4 py-2.5 rounded-xl border border-[#eadfca] text-[#173634] text-sm focus:outline-none focus:border-[#0e7975]/40 transition placeholder-[#95a2a0]"
                 style="background-color:#fbf8f1">
        </div>
        <div>
          <label class="text-[#708381] text-xs font-medium block mb-1.5">Phone</label>
          <input type="tel" [(ngModel)]="form.phone" placeholder="+27 XX XXX XXXX"
                 class="w-full px-4 py-2.5 rounded-xl border border-[#eadfca] text-[#173634] text-sm focus:outline-none focus:border-[#0e7975]/40 transition placeholder-[#95a2a0]"
                 style="background-color:#fbf8f1">
        </div>
      </div>
    </div>
    <div class="rounded-2xl border border-[#eadfca] p-6 space-y-5" style="background-color:#ffffff">
      <div class="flex items-center gap-3 border-b border-[#eadfca] pb-4">
        <div class="w-9 h-9 rounded-xl bg-[#0e7975]/10 flex items-center justify-center flex-shrink-0">
          <lucide-icon [img]="MapPin" [size]="17" class="text-[#0e7975]"></lucide-icon>
        </div>
        <div>
          <p class="text-[#173634] font-semibold text-sm">Service Area</p>
          <p class="text-[#849390] text-xs">How far will you travel to customers?</p>
        </div>
      </div>

      <!-- Base address -->
      <div class="grid sm:grid-cols-2 gap-4">
        <div class="sm:col-span-2">
          <label class="text-[#708381] text-xs font-medium block mb-1.5">Base Address</label>
          <input type="text" [(ngModel)]="form.address" placeholder="Your operating address"
                 class="w-full px-4 py-2.5 rounded-xl border border-[#eadfca] text-[#173634] text-sm focus:outline-none focus:border-[#0e7975]/40 transition placeholder-[#95a2a0]"
                 style="background-color:#fbf8f1">
        </div>
        <div>
          <label class="text-[#708381] text-xs font-medium block mb-1.5">City</label>
          <input type="text" [(ngModel)]="form.city" placeholder="Johannesburg"
                 class="w-full px-4 py-2.5 rounded-xl border border-[#eadfca] text-[#173634] text-sm focus:outline-none focus:border-[#0e7975]/40 transition placeholder-[#95a2a0]"
                 style="background-color:#fbf8f1">
        </div>
        <div>
          <label class="text-[#708381] text-xs font-medium block mb-1.5">Province</label>
          <select [(ngModel)]="form.province"
                  class="w-full px-4 py-2.5 rounded-xl border border-[#eadfca] text-[#173634] text-sm focus:outline-none focus:border-[#0e7975]/40 transition cursor-pointer"
                  style="background-color:#fbf8f1">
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
      </div>

      <!-- Travel mode -->
      <div class="space-y-2">
        <label class="text-[#5f6d6c] text-xs font-medium uppercase tracking-wider">Service Mode</label>
        <div class="grid sm:grid-cols-3 gap-3">
          @for (mode of travelModes; track mode.value) {
            <button type="button"
                    (click)="form.travel_mode = mode.value"
                    class="flex items-start gap-3 p-3.5 rounded-xl border text-left transition cursor-pointer"
                    [ngClass]="form.travel_mode === mode.value
                      ? 'border-[#0e7975]/40 bg-[#14F1C6]/8 text-[#0e7975]'
                      : 'border-[#eadfca] text-[#708381] hover:bg-[#f8f2e6] hover:text-[#526664]'">
              <lucide-icon [img]="mode.icon" [size]="16" class="mt-0.5 flex-shrink-0"></lucide-icon>
              <div>
                <p class="text-xs font-semibold">{{ mode.label }}</p>
                <p class="text-[10px] mt-0.5 opacity-70">{{ mode.desc }}</p>
              </div>
            </button>
          }
        </div>
      </div>

      <!-- Radius slider -->
      @if (form.travel_mode !== 'customer_comes_to_provider') {
        <div class="space-y-3">
          <div class="flex items-center justify-between">
            <label class="text-[#5f6d6c] text-xs font-medium uppercase tracking-wider">Travel Radius</label>
            <span class="text-[#0e7975] font-bold text-sm">{{ form.service_radius_km }} km</span>
          </div>
          <input type="range" min="1" max="100" step="1"
                 [(ngModel)]="form.service_radius_km"
                 class="w-full h-1.5 rounded-full appearance-none cursor-pointer accent-[#14F1C6]"
                 style="background: linear-gradient(to right, #14F1C6 {{ (form.service_radius_km / 100) * 100 }}%, rgba(255,255,255,0.1) {{ (form.service_radius_km / 100) * 100 }}%)">
          <div class="flex justify-between text-[#aab5b3] text-[10px]">
            <span>1 km</span><span>25 km</span><span>50 km</span><span>100 km</span>
          </div>
        </div>
      }

      <!-- Callout fee -->
      @if (form.travel_mode !== 'customer_comes_to_provider') {
        <div class="space-y-2">
          <label class="text-[#5f6d6c] text-xs font-medium uppercase tracking-wider">Base Callout Fee (optional)</label>
          <div class="relative">
            <span class="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#849390] text-sm font-medium">R</span>
            <input type="number" min="0" step="10"
                   [(ngModel)]="form.base_callout_fee"
                   placeholder="0"
                   class="w-full pl-8 pr-4 py-2.5 rounded-xl border border-[#eadfca] text-[#173634] text-sm focus:outline-none focus:border-[#0e7975]/40 transition"
                   style="background-color:#fbf8f1">
          </div>
          <p class="text-[#95a2a0] text-xs">A fixed travel fee added per booking (leave 0 if included in service price)</p>
        </div>
      }
    </div>

    <!-- Business Profile -->
    <div class="rounded-2xl border border-[#eadfca] p-6 space-y-5" style="background-color:#ffffff">
      <div class="flex items-center gap-3 border-b border-[#eadfca] pb-4">
        <div class="w-9 h-9 rounded-xl bg-[#3B82F6]/10 flex items-center justify-center flex-shrink-0">
          <lucide-icon [img]="Briefcase" [size]="17" class="text-[#3B82F6]"></lucide-icon>
        </div>
        <div>
          <p class="text-[#173634] font-semibold text-sm">Business Profile</p>
          <p class="text-[#849390] text-xs">Visible to customers when they view your services</p>
        </div>
      </div>

      <div class="space-y-2">
        <label class="text-[#5f6d6c] text-xs font-medium uppercase tracking-wider">Business / Trade Name</label>
        <input type="text" [(ngModel)]="form.business_name" placeholder="e.g. Elite Barbers Sandton"
               class="w-full px-4 py-2.5 rounded-xl border border-[#eadfca] text-[#173634] text-sm focus:outline-none focus:border-[#0e7975]/40 transition placeholder-[#95a2a0]"
               style="background-color:#fbf8f1">
      </div>

      <div class="space-y-2">
        <label class="text-[#5f6d6c] text-xs font-medium uppercase tracking-wider">Bio / About</label>
        <textarea [(ngModel)]="form.bio" rows="3" placeholder="Describe your experience, specialities, and what makes you great…"
                  class="w-full px-4 py-2.5 rounded-xl border border-[#eadfca] text-[#173634] text-sm focus:outline-none focus:border-[#0e7975]/40 transition placeholder-[#95a2a0] resize-none"
                  style="background-color:#fbf8f1"></textarea>
      </div>
    </div>

    <!-- Save + Feedback -->
    @if (saveError()) {
      <p class="text-red-400 text-sm bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-3">{{ saveError() }}</p>
    }
    @if (saved()) {
      <div class="flex items-center gap-2 text-emerald-400 text-sm bg-emerald-500/10 border border-emerald-500/20 rounded-xl px-4 py-3">
        <lucide-icon [img]="CheckCircle" [size]="16"></lucide-icon>
        Settings saved successfully
      </div>
    }

    <div class="flex justify-end">
      <button (click)="save()"
              [disabled]="saving()"
              class="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#c9980a]/15 border border-[#c9980a]/35 text-[#0e7975] text-sm font-semibold hover:bg-[#c9980a]/25 transition cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed">
        @if (saving()) {
          <div class="w-4 h-4 border-2 border-[#14F1C6]/30 border-t-[#14F1C6] rounded-full animate-spin"></div>
        } @else {
          <lucide-icon [img]="Save" [size]="15"></lucide-icon>
        }
        {{ saving() ? 'Saving…' : 'Save Settings' }}
      </button>
    </div>

</div>
  `,
})
export class ProviderSettingsComponent implements OnInit {
  private userService = inject(UserService);
  private uploadService = inject(UploadService);

  readonly MapPin = MapPin;
  readonly Car = Car;
  readonly Home = Home;
  readonly Briefcase = Briefcase;
  readonly DollarSign = DollarSign;
  readonly Save = Save;
  readonly CheckCircle = CheckCircle;
  readonly UploadCloud = UploadCloud;

  profileUploading = false;
  saving = signal(false);
  saved = signal(false);
  saveError = signal('');

  form = {
    // Direct user fields
    name: '',
    phone: '',
    address: '',
    city: '',
    province: '',
    profile_image_url: '',
    // Stored in user.metadata
    business_name: '',
    bio: '',
    travel_mode: 'provider_travels' as TravelMode,
    service_radius_km: 15,
    base_callout_fee: 0,
  };

  get initials(): string {
    return (this.form.name || '?').split(' ').map(w => w[0]).slice(0, 2).join('').toUpperCase();
  }

  travelModes: { value: TravelMode; label: string; desc: string; icon: any }[] = [
    { value: 'provider_travels',          label: 'I Travel',        desc: 'You go to the customer',     icon: Car  },
    { value: 'customer_comes_to_provider',label: 'Customer Comes',  desc: 'Customer comes to you',      icon: Home },
    { value: 'both',                       label: 'Both',            desc: 'Either arrangement works',   icon: MapPin },
  ];

  ngOnInit() {
    const user = this.userService.getUser;
    if (!user) return;
    this.form = {
      name:              user.name              ?? '',
      phone:             user.phone             ?? '',
      address:           user.address           ?? '',
      city:              user.city              ?? '',
      province:          user.province          ?? '',
      profile_image_url: user.profile_image_url ?? '',
      business_name:     user.metadata?.business_name    ?? '',
      bio:               user.metadata?.bio               ?? '',
      travel_mode:      (user.metadata?.travel_mode as TravelMode) ?? 'provider_travels',
      service_radius_km: user.metadata?.service_radius_km ?? 15,
      base_callout_fee:  user.metadata?.base_callout_fee  ?? 0,
    };
  }

  onProfilePicChange(files: FileList | null) {
    if (!files?.length) return;
    this.profileUploading = true;
    this.uploadService.onUpload(files, (url) => {
      this.form.profile_image_url = url;
      this.profileUploading = false;
    });
  }

  save() {
    const user = this.userService.getUser;
    if (!user) return;

    this.saving.set(true);
    this.saveError.set('');
    this.saved.set(false);

    const updated: User = {
      ...user,
      name:              this.form.name,
      phone:             this.form.phone,
      address:           this.form.address,
      city:              this.form.city,
      province:          this.form.province,
      profile_image_url: this.form.profile_image_url,
      metadata: {
        ...user.metadata,
        business_name:     this.form.business_name,
        bio:               this.form.bio,
        travel_mode:       this.form.travel_mode,
        service_radius_km: this.form.service_radius_km,
        base_callout_fee:  this.form.base_callout_fee,
      },
    };

    this.userService.save(updated).subscribe({
      next: (savedUser) => {
        this.userService.updateUserState(savedUser);
        this.saving.set(false);
        this.saved.set(true);
        setTimeout(() => this.saved.set(false), 3000);
      },
      error: () => {
        this.saveError.set('Failed to save settings. Please try again.');
        this.saving.set(false);
      },
    });
  }
}
