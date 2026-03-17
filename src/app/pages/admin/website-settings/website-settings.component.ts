import { Component, inject, signal, OnInit, ElementRef, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { LucideAngularModule, Save, Upload, Globe, Image, Type, AlignLeft, Hash } from 'lucide-angular';
import { CollectionDataService } from '../../../../services/collection.data.service';
import { UploadService } from '../../../../shared/upload-input/UploadService';
import { CollectionNames, ICollectionData } from '../../../../models/ICollection';
import { WebsiteSettingsData } from '../../../../models/website-settings.model';

const DEFAULTS: Required<WebsiteSettingsData> = {
  hero_bg_image: '/images/hero-bg.png',
  hero_badge_label: 'Now live in your city',
  hero_headline_line1: 'Your City.',
  hero_headline_line2: 'Your Services.',
  hero_headline_line3: 'On Demand.',
  hero_subheadline: 'Discover and book trusted local professionals — salons, repairs, cleaning, fitness and more. Real-time availability, instant booking, zero hassle.',
  hero_cta_label: 'Find Services',
  stat1_value: '2,000+', stat1_label: 'Service Providers',
  stat2_value: '50k+',   stat2_label: 'Happy Customers',
  stat3_value: '30+',    stat3_label: 'Categories',
  stat4_value: '4.9★',   stat4_label: 'Average Rating',
  services_section_label: 'What We Offer',
  services_section_title: 'Every Service You Need',
  services_section_subtitle: 'From beauty to repairs — skilled professionals near you, available today.',
  value_bg_image: '/images/value-bg.jpg',
  value_section_label: 'Why Waasha',
  value_section_title: 'Built for Trust, Designed for Speed',
  value_section_description: 'We built Waasha because finding a reliable local professional shouldn\'t feel like a lottery. Every provider is verified, every booking is protected, every experience is tracked.',
  business_section_label: 'For Business',
  business_section_title: 'Grow Your Business the Smart Way',
  business_section_description: 'Join thousands of professionals already using Waasha to manage bookings, attract new clients, and grow their revenue — all from one dashboard.',
  business_cta_label: 'Register Your Business',
  newsletter_badge_label: 'Early Access',
  newsletter_title: 'Be the First to Know When We Launch Near You',
  newsletter_subtitle: 'Drop your email and we\'ll notify you the moment Waasha goes live in your area.',
  site_name: 'Waasha',
  logo_url: '/logo.png',
  primary_color: '#7C5CFF',
};

@Component({
  selector: 'app-website-settings',
  standalone: true,
  imports: [CommonModule, FormsModule, LucideAngularModule],
  template: `
    <!-- Hidden file inputs -->
    <input #heroBgInput type="file" accept="image/*" class="hidden"
           (change)="onImagePick($event, 'hero_bg_image', heroBgInput)">
    <input #valueBgInput type="file" accept="image/*" class="hidden"
           (change)="onImagePick($event, 'value_bg_image', valueBgInput)">
    <input #logoInput type="file" accept="image/*" class="hidden"
           (change)="onImagePick($event, 'logo_url', logoInput)">

    <!-- Save bar -->
    <div class="flex items-center justify-between mb-6">
      <div>
        <p class="text-white/35 text-xs mt-0.5">Changes are saved as a single configuration record and applied to the landing page immediately.</p>
      </div>
      <button (click)="save()"
              [disabled]="saving()"
              class="flex items-center gap-2 px-5 py-2.5 rounded-xl text-white text-xs font-semibold transition cursor-pointer disabled:opacity-50"
              style="background:linear-gradient(135deg,#7C5CFF,#3B82F6)">
        <lucide-icon [img]="Save" [size]="14" [class.animate-spin]="saving()"></lucide-icon>
        {{ saving() ? 'Saving…' : 'Save Changes' }}
      </button>
    </div>

    @if (loading()) {
      <div class="space-y-4">
        @for (_ of [1,2,3,4]; track $index) {
          <div class="h-24 rounded-2xl bg-white/3 animate-pulse"></div>
        }
      </div>
    } @else {

    <div class="space-y-6">

      <!-- ── HERO SECTION ───────────────────────────────────────────── -->
      <div class="rounded-2xl border border-white/5 overflow-hidden" style="background-color:#121821">
        <div class="px-5 py-4 border-b border-white/5 flex items-center gap-2">
          <lucide-icon [img]="Image" [size]="15" class="text-[#7C5CFF]"></lucide-icon>
          <span class="text-white/80 font-semibold text-sm">Hero Section</span>
        </div>
        <div class="p-5 space-y-4">

          <!-- Hero BG image -->
          <div>
            <label class="field-label">Background Image</label>
            <div class="flex items-center gap-3 mt-1.5">
              @if (form.hero_bg_image) {
                <img [src]="form.hero_bg_image" class="h-16 w-28 object-cover rounded-xl border border-white/10 flex-shrink-0">
              }
              <button (click)="heroBgInput.click()"
                      [disabled]="uploading['hero_bg_image']"
                      class="flex items-center gap-2 px-3 py-2 rounded-xl border border-white/10 text-white/50 text-xs hover:border-[#7C5CFF]/40 hover:text-white/80 transition cursor-pointer disabled:opacity-50">
                <lucide-icon [img]="Upload" [size]="13"></lucide-icon>
                {{ uploading['hero_bg_image'] ? 'Uploading…' : 'Upload Image' }}
              </button>
              @if (form.hero_bg_image) {
                <button (click)="form.hero_bg_image = ''" class="text-white/20 hover:text-red-400 text-xs transition cursor-pointer">Remove</button>
              }
            </div>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label class="field-label">Badge Label</label>
              <input [(ngModel)]="form.hero_badge_label" [placeholder]="DEFAULTS.hero_badge_label" class="field-input mt-1.5">
            </div>
            <div>
              <label class="field-label">CTA Button Text</label>
              <input [(ngModel)]="form.hero_cta_label" [placeholder]="DEFAULTS.hero_cta_label" class="field-input mt-1.5">
            </div>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label class="field-label">Headline — Line 1</label>
              <input [(ngModel)]="form.hero_headline_line1" [placeholder]="DEFAULTS.hero_headline_line1" class="field-input mt-1.5">
            </div>
            <div>
              <label class="field-label">Headline — Line 2</label>
              <input [(ngModel)]="form.hero_headline_line2" [placeholder]="DEFAULTS.hero_headline_line2" class="field-input mt-1.5">
            </div>
            <div>
              <label class="field-label">Headline — Line 3 (gradient)</label>
              <input [(ngModel)]="form.hero_headline_line3" [placeholder]="DEFAULTS.hero_headline_line3" class="field-input mt-1.5">
            </div>
          </div>

          <div>
            <label class="field-label">Sub-headline Paragraph</label>
            <textarea [(ngModel)]="form.hero_subheadline" [placeholder]="DEFAULTS.hero_subheadline"
                      rows="3" class="field-input mt-1.5 resize-none"></textarea>
          </div>

        </div>
      </div>

      <!-- ── STATS BAR ──────────────────────────────────────────────── -->
      <div class="rounded-2xl border border-white/5 overflow-hidden" style="background-color:#121821">
        <div class="px-5 py-4 border-b border-white/5 flex items-center gap-2">
          <lucide-icon [img]="Hash" [size]="15" class="text-[#14F1C6]"></lucide-icon>
          <span class="text-white/80 font-semibold text-sm">Stats Bar</span>
        </div>
        <div class="p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          @for (i of [1,2,3,4]; track i) {
            <div class="space-y-2">
              <div>
                <label class="field-label">Stat {{ i }} — Value</label>
                <input [(ngModel)]="form['stat' + i + '_value']" [placeholder]="DEFAULTS['stat' + i + '_value']" class="field-input mt-1">
              </div>
              <div>
                <label class="field-label">Stat {{ i }} — Label</label>
                <input [(ngModel)]="form['stat' + i + '_label']" [placeholder]="DEFAULTS['stat' + i + '_label']" class="field-input mt-1">
              </div>
            </div>
          }
        </div>
      </div>

      <!-- ── SERVICES SECTION ───────────────────────────────────────── -->
      <div class="rounded-2xl border border-white/5 overflow-hidden" style="background-color:#121821">
        <div class="px-5 py-4 border-b border-white/5 flex items-center gap-2">
          <lucide-icon [img]="Type" [size]="15" class="text-[#3B82F6]"></lucide-icon>
          <span class="text-white/80 font-semibold text-sm">"What We Offer" Section</span>
        </div>
        <div class="p-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label class="field-label">Section Label (small caps above title)</label>
            <input [(ngModel)]="form.services_section_label" [placeholder]="DEFAULTS.services_section_label" class="field-input mt-1.5">
          </div>
          <div>
            <label class="field-label">Section Title</label>
            <input [(ngModel)]="form.services_section_title" [placeholder]="DEFAULTS.services_section_title" class="field-input mt-1.5">
          </div>
          <div class="sm:col-span-2">
            <label class="field-label">Section Subtitle</label>
            <input [(ngModel)]="form.services_section_subtitle" [placeholder]="DEFAULTS.services_section_subtitle" class="field-input mt-1.5">
          </div>
        </div>
      </div>

      <!-- ── VALUE / WHY WAASHA SECTION ────────────────────────────── -->
      <div class="rounded-2xl border border-white/5 overflow-hidden" style="background-color:#121821">
        <div class="px-5 py-4 border-b border-white/5 flex items-center gap-2">
          <lucide-icon [img]="AlignLeft" [size]="15" class="text-[#F59E0B]"></lucide-icon>
          <span class="text-white/80 font-semibold text-sm">"Why Waasha" Section</span>
        </div>
        <div class="p-5 space-y-4">
          <!-- Value BG Image -->
          <div>
            <label class="field-label">Background Image</label>
            <div class="flex items-center gap-3 mt-1.5">
              @if (form.value_bg_image) {
                <img [src]="form.value_bg_image" class="h-14 w-24 object-cover rounded-xl border border-white/10 flex-shrink-0">
              }
              <button (click)="valueBgInput.click()"
                      [disabled]="uploading['value_bg_image']"
                      class="flex items-center gap-2 px-3 py-2 rounded-xl border border-white/10 text-white/50 text-xs hover:border-[#7C5CFF]/40 hover:text-white/80 transition cursor-pointer disabled:opacity-50">
                <lucide-icon [img]="Upload" [size]="13"></lucide-icon>
                {{ uploading['value_bg_image'] ? 'Uploading…' : 'Upload Image' }}
              </button>
              @if (form.value_bg_image) {
                <button (click)="form.value_bg_image = ''" class="text-white/20 hover:text-red-400 text-xs transition cursor-pointer">Remove</button>
              }
            </div>
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label class="field-label">Section Label</label>
              <input [(ngModel)]="form.value_section_label" [placeholder]="DEFAULTS.value_section_label" class="field-input mt-1.5">
            </div>
            <div>
              <label class="field-label">Section Title</label>
              <input [(ngModel)]="form.value_section_title" [placeholder]="DEFAULTS.value_section_title" class="field-input mt-1.5">
            </div>
          </div>
          <div>
            <label class="field-label">Description Paragraph</label>
            <textarea [(ngModel)]="form.value_section_description" [placeholder]="DEFAULTS.value_section_description"
                      rows="3" class="field-input mt-1.5 resize-none"></textarea>
          </div>
        </div>
      </div>

      <!-- ── FOR BUSINESS SECTION ───────────────────────────────────── -->
      <div class="rounded-2xl border border-white/5 overflow-hidden" style="background-color:#121821">
        <div class="px-5 py-4 border-b border-white/5 flex items-center gap-2">
          <lucide-icon [img]="Globe" [size]="15" class="text-[#22C55E]"></lucide-icon>
          <span class="text-white/80 font-semibold text-sm">"For Business" Section</span>
        </div>
        <div class="p-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label class="field-label">Section Label</label>
            <input [(ngModel)]="form.business_section_label" [placeholder]="DEFAULTS.business_section_label" class="field-input mt-1.5">
          </div>
          <div>
            <label class="field-label">CTA Button Text</label>
            <input [(ngModel)]="form.business_cta_label" [placeholder]="DEFAULTS.business_cta_label" class="field-input mt-1.5">
          </div>
          <div>
            <label class="field-label">Section Title</label>
            <input [(ngModel)]="form.business_section_title" [placeholder]="DEFAULTS.business_section_title" class="field-input mt-1.5">
          </div>
          <div>
            <label class="field-label">Description</label>
            <textarea [(ngModel)]="form.business_section_description" [placeholder]="DEFAULTS.business_section_description"
                      rows="3" class="field-input mt-1.5 resize-none"></textarea>
          </div>
        </div>
      </div>

      <!-- ── NEWSLETTER SECTION ─────────────────────────────────────── -->
      <div class="rounded-2xl border border-white/5 overflow-hidden" style="background-color:#121821">
        <div class="px-5 py-4 border-b border-white/5 flex items-center gap-2">
          <lucide-icon [img]="AlignLeft" [size]="15" class="text-[#EC4899]"></lucide-icon>
          <span class="text-white/80 font-semibold text-sm">Newsletter / CTA Section</span>
        </div>
        <div class="p-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label class="field-label">Badge Label</label>
            <input [(ngModel)]="form.newsletter_badge_label" [placeholder]="DEFAULTS.newsletter_badge_label" class="field-input mt-1.5">
          </div>
          <div>
            <label class="field-label">Title</label>
            <input [(ngModel)]="form.newsletter_title" [placeholder]="DEFAULTS.newsletter_title" class="field-input mt-1.5">
          </div>
          <div class="sm:col-span-2">
            <label class="field-label">Subtitle</label>
            <textarea [(ngModel)]="form.newsletter_subtitle" [placeholder]="DEFAULTS.newsletter_subtitle"
                      rows="2" class="field-input mt-1.5 resize-none"></textarea>
          </div>
        </div>
      </div>

      <!-- ── GENERAL / BRAND ────────────────────────────────────────── -->
      <div class="rounded-2xl border border-white/5 overflow-hidden" style="background-color:#121821">
        <div class="px-5 py-4 border-b border-white/5 flex items-center gap-2">
          <lucide-icon [img]="Globe" [size]="15" class="text-white/40"></lucide-icon>
          <span class="text-white/80 font-semibold text-sm">Brand &amp; General</span>
        </div>
        <div class="p-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label class="field-label">Site Name</label>
            <input [(ngModel)]="form.site_name" [placeholder]="DEFAULTS.site_name" class="field-input mt-1.5">
          </div>
          <div>
            <label class="field-label">Primary Colour (hex)</label>
            <div class="flex items-center gap-2 mt-1.5">
              <input type="color" [(ngModel)]="form.primary_color"
                     class="h-9 w-12 rounded-lg border border-white/10 cursor-pointer bg-transparent p-0.5">
              <input [(ngModel)]="form.primary_color" [placeholder]="DEFAULTS.primary_color" class="field-input flex-1">
            </div>
          </div>
          <!-- Logo -->
          <div class="sm:col-span-2">
            <label class="field-label">Logo</label>
            <div class="flex items-center gap-3 mt-1.5">
              @if (form.logo_url) {
                <img [src]="form.logo_url" class="h-10 object-contain rounded border border-white/10 bg-white/3 px-2">
              }
              <button (click)="logoInput.click()"
                      [disabled]="uploading['logo_url']"
                      class="flex items-center gap-2 px-3 py-2 rounded-xl border border-white/10 text-white/50 text-xs hover:border-[#7C5CFF]/40 hover:text-white/80 transition cursor-pointer disabled:opacity-50">
                <lucide-icon [img]="Upload" [size]="13"></lucide-icon>
                {{ uploading['logo_url'] ? 'Uploading…' : 'Upload Logo' }}
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- Floating save at bottom -->
      <div class="flex justify-end pb-4">
        <button (click)="save()"
                [disabled]="saving()"
                class="flex items-center gap-2 px-6 py-3 rounded-xl text-white text-sm font-semibold transition cursor-pointer disabled:opacity-50"
                style="background:linear-gradient(135deg,#7C5CFF,#3B82F6)">
          <lucide-icon [img]="Save" [size]="15"></lucide-icon>
          {{ saving() ? 'Saving…' : 'Save Changes' }}
        </button>
      </div>

    </div>

    } <!-- end @if loading -->

    <!-- Toast -->
    @if (toast()) {
      <div class="fixed bottom-6 right-6 z-50 flex items-center gap-3 px-5 py-3.5 rounded-2xl shadow-2xl text-sm font-medium transition"
           [ngClass]="toast()!.type === 'success'
             ? 'bg-emerald-500/90 text-white'
             : 'bg-red-500/90 text-white'">
        {{ toast()!.message }}
      </div>
    }
  `,
  styles: [`
    .field-label { color: rgba(255,255,255,0.4); font-size: 0.75rem; font-weight: 500; }
    .field-input {
      width: 100%; background: #0B0F14; border: 1px solid rgba(255,255,255,0.08);
      border-radius: 0.75rem; padding: 0.625rem 0.875rem;
      color: rgba(255,255,255,0.75); font-size: 0.75rem; outline: none; transition: border-color 0.15s;
    }
    .field-input::placeholder { color: rgba(255,255,255,0.2); }
    .field-input:focus { border-color: rgba(124,92,255,0.5); }
  `],
})
export class WebsiteSettingsComponent implements OnInit {
  private collectionService = inject(CollectionDataService);
  private uploadService = inject(UploadService);

  readonly Save = Save;
  readonly Upload = Upload;
  readonly Globe = Globe;
  readonly Image = Image;
  readonly Type = Type;
  readonly AlignLeft = AlignLeft;
  readonly Hash = Hash;
  readonly DEFAULTS = DEFAULTS;

  loading = signal(true);
  saving = signal(false);
  toast = signal<{ type: 'success' | 'error'; message: string } | null>(null);

  uploading: Record<string, boolean> = {};

  /** The existing record id (0 = not yet saved) */
  private recordId = 0;

  form: WebsiteSettingsData = { ...DEFAULTS };

  ngOnInit() {
    this.collectionService.list<WebsiteSettingsData>(CollectionNames.WebsiteSettings, {
      limit: 1,
    }).subscribe({
      next: (records) => {
        if (records.length > 0) {
          this.recordId = records[0].id;
          this.form = { ...DEFAULTS, ...records[0].data };
        }
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  onImagePick(event: Event, field: keyof WebsiteSettingsData, input: HTMLInputElement) {
    const files = (event.target as HTMLInputElement).files;
    if (!files?.length) return;
    this.uploading[field] = true;
    this.uploadService.onUpload(files, (url) => {
      (this.form as any)[field] = url;
      this.uploading[field] = false;
    });
    input.value = '';
  }

  save() {
    this.saving.set(true);
    const record: ICollectionData<WebsiteSettingsData> = {
      id: this.recordId,
      collection_id: CollectionNames.WebsiteSettings,
      parent_id: 0,
      website_id: CollectionNames.WebsiteId,
      data: { ...this.form },
    };

    this.collectionService.save(record).subscribe({
      next: (saved) => {
        this.recordId = saved.id;
        this.saving.set(false);
        this.showToast('success', 'Settings saved successfully!');
      },
      error: () => {
        this.saving.set(false);
        this.showToast('error', 'Failed to save — please try again.');
      },
    });
  }

  private showToast(type: 'success' | 'error', message: string) {
    this.toast.set({ type, message });
    setTimeout(() => this.toast.set(null), 3500);
  }
}
