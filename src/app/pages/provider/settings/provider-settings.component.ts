import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { LucideAngularModule, MapPin, Car, Home, DollarSign, Save, CheckCircle, UploadCloud, User } from 'lucide-angular';
import { CollectionDataService } from '../../../../services/collection.data.service';
import { CollectionNames, ICollectionData } from '../../../../models/ICollection';
import { ProviderSettingsData, TravelMode } from '../../../../models/service.model';
import { UserService } from '../../../../services/user.service';
import { UploadService } from '../../../../shared/upload-input/UploadService';

@Component({
  selector: 'app-provider-settings',
  standalone: true,
  imports: [CommonModule, FormsModule, LucideAngularModule],
  template: `
<div class="max-w-2xl space-y-6">

  <!-- Header -->
  <div>
    <h2 class="text-white/80 font-semibold">Provider Settings</h2>
    <p class="text-white/30 text-xs mt-0.5">Configure your service area and business details</p>
  </div>

  @if (loading()) {
    <div class="flex items-center justify-center py-20">
      <div class="w-6 h-6 border-2 border-[#14F1C6]/30 border-t-[#14F1C6] rounded-full animate-spin"></div>
    </div>
  }

  @if (!loading()) {
    <!-- Profile Picture -->
    <div class="rounded-2xl border border-white/5 p-6 space-y-5" style="background-color:#121821">
      <div class="flex items-center gap-3 border-b border-white/5 pb-4">
        <div class="w-9 h-9 rounded-xl bg-[#7C5CFF]/10 flex items-center justify-center flex-shrink-0">
          <lucide-icon [img]="UserIcon" [size]="17" class="text-[#7C5CFF]"></lucide-icon>
        </div>
        <div>
          <p class="text-white/80 font-semibold text-sm">Profile Picture</p>
          <p class="text-white/30 text-xs">Shown to customers on your profile and listings</p>
        </div>
      </div>
      <input type="file" #profilePic (change)="onProfilePicChange(profilePic.files)" accept="image/*" class="hidden">
      <div class="flex items-center gap-5">
        <div class="w-20 h-20 rounded-2xl overflow-hidden flex-shrink-0 border border-white/10" style="background:rgba(124,92,255,0.12)">
          @if (form.profile_image_url) {
            <img [src]="form.profile_image_url" class="w-full h-full object-cover" alt="Profile picture">
          } @else {
            <div class="w-full h-full flex items-center justify-center">
              <lucide-icon [img]="UserIcon" [size]="28" class="text-white/20"></lucide-icon>
            </div>
          }
        </div>
        <div class="flex flex-col gap-2">
          <button type="button" (click)="profilePic.click()"
                  class="flex items-center gap-2 px-4 py-2 rounded-xl border border-white/10 text-white/50 text-xs hover:text-white/80 hover:bg-white/5 transition cursor-pointer">
            @if (profileUploading) {
              <div class="w-3.5 h-3.5 border-2 border-white/20 border-t-white/60 rounded-full animate-spin"></div>
              Uploading…
            } @else {
              <lucide-icon [img]="UploadCloud" [size]="13"></lucide-icon>
              {{ form.profile_image_url ? 'Change Photo' : 'Upload Photo' }}
            }
          </button>
          @if (form.profile_image_url) {
            <button type="button" (click)="form.profile_image_url = ''"
                    class="px-4 py-2 rounded-xl border border-red-500/20 text-red-400/70 text-xs hover:text-red-400 hover:bg-red-500/8 transition cursor-pointer text-left">
              Remove Photo
            </button>
          }
        </div>
      </div>
    </div>
    <div class="rounded-2xl border border-white/5 p-6 space-y-5" style="background-color:#121821">
      <div class="flex items-center gap-3 border-b border-white/5 pb-4">
        <div class="w-9 h-9 rounded-xl bg-[#14F1C6]/10 flex items-center justify-center flex-shrink-0">
          <lucide-icon [img]="MapPin" [size]="17" class="text-[#14F1C6]"></lucide-icon>
        </div>
        <div>
          <p class="text-white/80 font-semibold text-sm">Service Area</p>
          <p class="text-white/30 text-xs">How far will you travel to customers?</p>
        </div>
      </div>

      <!-- Travel mode -->
      <div class="space-y-2">
        <label class="text-white/50 text-xs font-medium uppercase tracking-wider">Service Mode</label>
        <div class="grid sm:grid-cols-3 gap-3">
          @for (mode of travelModes; track mode.value) {
            <button type="button"
                    (click)="form.travel_mode = mode.value"
                    class="flex items-start gap-3 p-3.5 rounded-xl border text-left transition cursor-pointer"
                    [ngClass]="form.travel_mode === mode.value
                      ? 'border-[#14F1C6]/40 bg-[#14F1C6]/8 text-[#14F1C6]'
                      : 'border-white/8 text-white/40 hover:bg-white/4 hover:text-white/60'">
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
            <label class="text-white/50 text-xs font-medium uppercase tracking-wider">Travel Radius</label>
            <span class="text-[#14F1C6] font-bold text-sm">{{ form.service_radius_km }} km</span>
          </div>
          <input type="range" min="1" max="100" step="1"
                 [(ngModel)]="form.service_radius_km"
                 class="w-full h-1.5 rounded-full appearance-none cursor-pointer accent-[#14F1C6]"
                 style="background: linear-gradient(to right, #14F1C6 {{ (form.service_radius_km / 100) * 100 }}%, rgba(255,255,255,0.1) {{ (form.service_radius_km / 100) * 100 }}%)">
          <div class="flex justify-between text-white/20 text-[10px]">
            <span>1 km</span><span>25 km</span><span>50 km</span><span>100 km</span>
          </div>
        </div>
      }

      <!-- Callout fee -->
      @if (form.travel_mode !== 'customer_comes_to_provider') {
        <div class="space-y-2">
          <label class="text-white/50 text-xs font-medium uppercase tracking-wider">Base Callout Fee (optional)</label>
          <div class="relative">
            <span class="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/30 text-sm font-medium">R</span>
            <input type="number" min="0" step="10"
                   [(ngModel)]="form.base_callout_fee"
                   placeholder="0"
                   class="w-full pl-8 pr-4 py-2.5 rounded-xl border border-white/8 text-white/80 text-sm focus:outline-none focus:border-[#14F1C6]/40 transition"
                   style="background-color:#0B0F14">
          </div>
          <p class="text-white/25 text-xs">A fixed travel fee added per booking (leave 0 if included in service price)</p>
        </div>
      }
    </div>

    <!-- Business Profile -->
    <div class="rounded-2xl border border-white/5 p-6 space-y-5" style="background-color:#121821">
      <div class="flex items-center gap-3 border-b border-white/5 pb-4">
        <div class="w-9 h-9 rounded-xl bg-[#3B82F6]/10 flex items-center justify-center flex-shrink-0">
          <lucide-icon [img]="Home" [size]="17" class="text-[#3B82F6]"></lucide-icon>
        </div>
        <div>
          <p class="text-white/80 font-semibold text-sm">Business Profile</p>
          <p class="text-white/30 text-xs">Visible to customers when they view your services</p>
        </div>
      </div>

      <div class="space-y-2">
        <label class="text-white/50 text-xs font-medium uppercase tracking-wider">Business / Trade Name</label>
        <input type="text" [(ngModel)]="form.business_name" placeholder="e.g. Elite Barbers Sandton"
               class="w-full px-4 py-2.5 rounded-xl border border-white/8 text-white/80 text-sm focus:outline-none focus:border-[#14F1C6]/40 transition placeholder-white/20"
               style="background-color:#0B0F14">
      </div>

      <div class="space-y-2">
        <label class="text-white/50 text-xs font-medium uppercase tracking-wider">Bio / About</label>
        <textarea [(ngModel)]="form.bio" rows="3" placeholder="Describe your experience, specialities, and what makes you great…"
                  class="w-full px-4 py-2.5 rounded-xl border border-white/8 text-white/80 text-sm focus:outline-none focus:border-[#14F1C6]/40 transition placeholder-white/20 resize-none"
                  style="background-color:#0B0F14"></textarea>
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
              class="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#14F1C6]/15 border border-[#14F1C6]/25 text-[#14F1C6] text-sm font-semibold hover:bg-[#14F1C6]/25 transition cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed">
        @if (saving()) {
          <div class="w-4 h-4 border-2 border-[#14F1C6]/30 border-t-[#14F1C6] rounded-full animate-spin"></div>
        } @else {
          <lucide-icon [img]="Save" [size]="15"></lucide-icon>
        }
        {{ saving() ? 'Saving…' : 'Save Settings' }}
      </button>
    </div>
  }

</div>
  `,
})
export class ProviderSettingsComponent implements OnInit {
  private collectionService = inject(CollectionDataService);
  private userService = inject(UserService);

  readonly MapPin = MapPin;
  readonly Car = Car;
  readonly Home = Home;
  readonly DollarSign = DollarSign;
  readonly Save = Save;
  readonly CheckCircle = CheckCircle;
  readonly UploadCloud = UploadCloud;
  readonly UserIcon = User;

  private uploadService = inject(UploadService);
  profileUploading = false;

  loading = signal(true);
  saving = signal(false);
  saved = signal(false);
  saveError = signal('');

  private existingRecord: ICollectionData<ProviderSettingsData> | null = null;

  form: ProviderSettingsData = {
    service_radius_km: 15,
    travel_mode: 'provider_travels',
    base_callout_fee: 0,
    business_name: '',
    bio: '',
    profile_image_url: '',
  };

  travelModes: { value: TravelMode; label: string; desc: string; icon: any }[] = [
    { value: 'provider_travels',          label: 'I Travel',        desc: 'You go to the customer',     icon: Car  },
    { value: 'customer_comes_to_provider',label: 'Customer Comes',  desc: 'Customer comes to you',      icon: Home },
    { value: 'both',                       label: 'Both',            desc: 'Either arrangement works',   icon: MapPin },
  ];

  ngOnInit() {
    const providerId = this.userService.getUser?.id;
    if (!providerId) { this.loading.set(false); return; }

    this.collectionService.getChildren(providerId, CollectionNames.ProviderSettings).subscribe({
      next: (records) => {
        if (records.length) {
          this.existingRecord = records[0] as ICollectionData<ProviderSettingsData>;
          this.form = { ...this.form, ...this.existingRecord.data };
        }
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  onProfilePicChange(files: FileList | null) {
    if (!files || !files.length) return;
    this.profileUploading = true;
    this.uploadService.onUpload(files, (url) => {
      this.form.profile_image_url = url;
      this.profileUploading = false;
    });
  }

  save() {
    const providerId = this.userService.getUser?.id;
    if (!providerId) return;

    this.saving.set(true);
    this.saveError.set('');
    this.saved.set(false);

    const payload: ICollectionData<ProviderSettingsData> = {
      id: this.existingRecord?.id ?? 0,
      parent_id: providerId,
      website_id: CollectionNames.WebsiteId,
      collection_id: CollectionNames.ProviderSettings,
      data: { ...this.form },
    };

    const op = this.existingRecord
      ? this.collectionService.updateData(payload)
      : this.collectionService.addData(payload);

    op.subscribe({
      next: (saved) => {
        this.existingRecord = saved as ICollectionData<ProviderSettingsData>;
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
