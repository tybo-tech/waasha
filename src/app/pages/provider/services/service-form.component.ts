import {
  Component, Input, Output, EventEmitter, OnChanges, SimpleChanges, OnInit, inject,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { LucideAngularModule, Lightbulb, Tag, UploadCloud } from 'lucide-angular';
import { ICollectionData } from '../../../../models/ICollection';
import { ServiceData, PricingModel } from '../../../../models/service.model';
import { CategoryData } from '../../../../models/category.model';
import { ServiceSuggestionsComponent, ServiceSuggestion } from './service-suggestions.component';
import { CollectionDataService } from '../../../../services/collection.data.service';
import { CollectionNames } from '../../../../models/ICollection';
import { UploadService } from '../../../../shared/upload-input/UploadService';

export interface ServiceFormValue {
  title: string;
  description: string;
  image_url: string;
  price: number | null;
  pricing_model: PricingModel;
  duration_minutes: number | null;
  category_id: number | null;
  service_radius_km: number | null;
  tags_raw: string;   // comma-separated, split on save
  is_active: boolean;
}

const EMPTY_FORM: ServiceFormValue = {
  title: '', description: '', image_url: '', price: null, pricing_model: 'fixed',
  duration_minutes: null, category_id: null, service_radius_km: null,
  tags_raw: '', is_active: true,
};

@Component({
  selector: 'app-service-form',
  standalone: true,
  imports: [CommonModule, FormsModule, LucideAngularModule, ServiceSuggestionsComponent],
  host: { class: 'relative block' },
  template: `
<form (ngSubmit)="submit()" class="p-5 sm:p-6 space-y-5 pb-8">

  <!-- Suggestions toggle -->
  <div class="flex items-center justify-between">
    <p class="text-[#849390] text-xs">Fill in the details below or use a quick pick</p>
    <button type="button" (click)="suggestionsOpen = !suggestionsOpen"
            class="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition cursor-pointer"
            [ngClass]="suggestionsOpen
              ? 'border-[#0e7975]/40 bg-[#0e7975]/10 text-[#0e7975]'
              : 'border-[#e7dcc7] text-[#708381] hover:text-[#173634] hover:bg-[#f8f2e6]'">
      <lucide-icon [img]="Lightbulb" [size]="13"></lucide-icon>
      {{ suggestionsOpen ? 'Hide' : 'Suggestions' }}
    </button>
  </div>

  <!-- Suggestions panel overlay -->
  @if (suggestionsOpen) {
    <div class="absolute inset-0 z-10 rounded-2xl overflow-hidden"
         style="background-color:#ffffff">
      <app-service-suggestions
        (closed)="suggestionsOpen = false"
        (picked)="applySuggestion($event)">
      </app-service-suggestions>
    </div>
  }

  <!-- Title -->
  <div>
    <label class="block text-[#5f6d6c] text-xs font-medium mb-1.5 uppercase tracking-wider">Service Title *</label>
    <input type="text" [(ngModel)]="form.title" name="title" required
           placeholder="e.g. Women's Haircut & Style"
           class="w-full bg-[#fbf8f1] border border-[#e7dcc7] rounded-xl px-4 py-3 text-[#173634] text-sm placeholder-[#95a2a0] focus:outline-none focus:border-[#0e7975]/50 transition" />
  </div>

  <!-- Description -->
  <div>
    <label class="block text-[#5f6d6c] text-xs font-medium mb-1.5 uppercase tracking-wider">Description *</label>
    <textarea [(ngModel)]="form.description" name="description" rows="3" required
              placeholder="What does your service include?"
              class="w-full bg-[#fbf8f1] border border-[#e7dcc7] rounded-xl px-4 py-3 text-[#173634] text-sm placeholder-[#95a2a0] focus:outline-none focus:border-[#0e7975]/50 transition resize-none"></textarea>
  </div>

  <!-- Service Image -->
  <div>
    <label class="block text-[#5f6d6c] text-xs font-medium mb-1.5 uppercase tracking-wider">
      Service Image <span class="text-[#aab5b3] normal-case font-normal">(optional)</span>
    </label>
    <input type="file" #svcImg (change)="onImageChange(svcImg.files)" accept="image/*" class="hidden">
    @if (form.image_url) {
      <div class="relative group w-full h-40 rounded-xl overflow-hidden border border-[#e7dcc7]">
        <img [src]="form.image_url" class="w-full h-full object-cover" alt="Service image">
        <div class="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition flex items-center justify-center gap-3">
          <button type="button" (click)="svcImg.click()"
                  class="px-3 py-1.5 rounded-lg bg-[#f8f2e6] text-[#173634] text-xs hover:bg-white/20 transition cursor-pointer">
            Change
          </button>
          <button type="button" (click)="form.image_url = ''"
                  class="px-3 py-1.5 rounded-lg bg-red-500/20 text-red-400 text-xs hover:bg-red-500/30 transition cursor-pointer">
            Remove
          </button>
        </div>
      </div>
    } @else {
      <button type="button" (click)="svcImg.click()"
              class="w-full h-28 flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-white/15 text-[#849390] hover:border-[#14F1C6]/50 hover:text-[#5f6d6c] transition cursor-pointer">
        @if (imageUploading) {
          <div class="w-5 h-5 border-2 border-white/20 border-t-white/60 rounded-full animate-spin"></div>
          <span class="text-xs">Uploading…</span>
        } @else {
          <lucide-icon [img]="UploadCloud" [size]="20"></lucide-icon>
          <span class="text-xs">Click to upload a service image</span>
        }
      </button>
    }
  </div>

  <!-- Category dropdown -->
  <div>
    <label class="block text-[#5f6d6c] text-xs font-medium mb-1.5 uppercase tracking-wider">Category *</label>
    @if (categoriesLoading) {
      <div class="w-full bg-[#fbf8f1] border border-[#e7dcc7] rounded-xl px-4 py-3 text-[#95a2a0] text-sm flex items-center gap-2">
        <div class="w-3.5 h-3.5 border-2 border-white/20 border-t-white/50 rounded-full animate-spin"></div>
        Loading categories…
      </div>
    } @else if (categories.length === 0) {
      <div class="w-full bg-[#fbf8f1] border border-[#e7dcc7] rounded-xl px-4 py-3 text-[#95a2a0] text-sm">
        No categories yet — ask your admin to add some.
      </div>
    } @else {
      <div class="relative">
        <select [(ngModel)]="form.category_id" name="category_id"
                class="w-full appearance-none bg-[#fbf8f1] border border-[#e7dcc7] rounded-xl px-4 py-3 text-[#173634] text-sm focus:outline-none focus:border-[#0e7975]/50 transition cursor-pointer pr-10">
          <option [ngValue]="null" disabled>Select a category</option>
          @for (cat of categories; track cat.id) {
            <option [ngValue]="cat.id">{{ cat.data.name }}</option>
          }
        </select>
        <lucide-icon [img]="Tag" [size]="14"
                     class="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#849390] pointer-events-none"></lucide-icon>
      </div>
    }
  </div>

  <!-- Price + Pricing model -->
  <div class="grid grid-cols-2 gap-3">
    <div>
      <label class="block text-[#5f6d6c] text-xs font-medium mb-1.5 uppercase tracking-wider">Price (R) *</label>
      <input type="number" [(ngModel)]="form.price" name="price" min="0" required
             placeholder="0"
             class="w-full bg-[#fbf8f1] border border-[#e7dcc7] rounded-xl px-4 py-3 text-[#173634] text-sm placeholder-[#95a2a0] focus:outline-none focus:border-[#0e7975]/50 transition" />
    </div>
    <div>
      <label class="block text-[#5f6d6c] text-xs font-medium mb-1.5 uppercase tracking-wider">Pricing</label>
      <select [(ngModel)]="form.pricing_model" name="pricing_model"
              class="w-full appearance-none bg-[#fbf8f1] border border-[#e7dcc7] rounded-xl px-4 py-3 text-[#173634] text-sm focus:outline-none focus:border-[#0e7975]/50 transition cursor-pointer">
        <option value="fixed">Fixed Price</option>
        <option value="hourly">Per Hour</option>
        <option value="starting_at">Starting At</option>
      </select>
    </div>
  </div>

  <!-- Duration + Radius -->
  <div class="grid grid-cols-2 gap-3">
    <div>
      <label class="block text-[#5f6d6c] text-xs font-medium mb-1.5 uppercase tracking-wider">Duration (min)</label>
      <input type="number" [(ngModel)]="form.duration_minutes" name="duration_minutes" min="5"
             placeholder="60"
             class="w-full bg-[#fbf8f1] border border-[#e7dcc7] rounded-xl px-4 py-3 text-[#173634] text-sm placeholder-[#95a2a0] focus:outline-none focus:border-[#0e7975]/50 transition" />
    </div>
    <div>
      <label class="block text-[#5f6d6c] text-xs font-medium mb-1.5 uppercase tracking-wider">Travel Radius (km)</label>
      <input type="number" [(ngModel)]="form.service_radius_km" name="service_radius_km" min="0"
             placeholder="10"
             class="w-full bg-[#fbf8f1] border border-[#e7dcc7] rounded-xl px-4 py-3 text-[#173634] text-sm placeholder-[#95a2a0] focus:outline-none focus:border-[#0e7975]/50 transition" />
    </div>
  </div>

  <!-- Tags -->
  <div>
    <label class="block text-[#5f6d6c] text-xs font-medium mb-1.5 uppercase tracking-wider">Tags</label>
    <input type="text" [(ngModel)]="form.tags_raw" name="tags_raw"
           placeholder="haircut, style, blowdry  (comma-separated)"
           class="w-full bg-[#fbf8f1] border border-[#e7dcc7] rounded-xl px-4 py-3 text-[#173634] text-sm placeholder-[#95a2a0] focus:outline-none focus:border-[#0e7975]/50 transition" />
  </div>

  <!-- Active toggle -->
  <label class="flex items-center gap-3 cursor-pointer select-none">
    <div class="relative">
      <input type="checkbox" [(ngModel)]="form.is_active" name="is_active" class="sr-only">
      <div class="w-10 h-6 rounded-full transition"
           [ngClass]="form.is_active ? 'bg-[#14F1C6]/30' : 'bg-[#f8f2e6]'">
        <div class="absolute top-1 w-4 h-4 rounded-full transition-all"
             [ngClass]="form.is_active ? 'left-5 bg-[#14F1C6]' : 'left-1 bg-[#f8f2e6]0'"></div>
      </div>
    </div>
    <span class="text-[#526664] text-sm">List this service as active</span>
  </label>

  <!-- Error -->
  @if (error) {
    <p class="text-red-400 text-sm bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-3">{{ error }}</p>
  }

  <!-- Actions -->
  <div class="flex gap-3 pt-1">
    <button type="button" (click)="cancelled.emit()"
            class="flex-1 py-2.5 rounded-xl border border-[#e7dcc7] text-[#5f6d6c] text-sm font-medium hover:bg-[#f8f2e6] transition cursor-pointer">
      Cancel
    </button>
    <button type="submit" [disabled]="saving"
            class="flex-1 py-2.5 rounded-xl bg-[#c9980a]/15 border border-[#c9980a]/35 text-[#0e7975] text-sm font-semibold hover:bg-[#c9980a]/25 transition disabled:opacity-40 cursor-pointer">
      {{ saving ? 'Saving…' : (editItem ? 'Save Changes' : 'Add Service') }}
    </button>
  </div>

</form>
  `,
})
export class ServiceFormComponent implements OnInit, OnChanges {
  @Input() editItem: ICollectionData<ServiceData> | null = null;
  @Input() saving = false;
  @Output() submitted = new EventEmitter<ServiceFormValue>();
  @Output() cancelled = new EventEmitter<void>();

  private collectionService = inject(CollectionDataService);

  readonly Lightbulb = Lightbulb;
  readonly Tag = Tag;
  readonly UploadCloud = UploadCloud;
  private uploadService = inject(UploadService);

  form: ServiceFormValue = { ...EMPTY_FORM };
  suggestionsOpen = false;
  imageUploading = false;
  error = '';
  categories: ICollectionData<CategoryData>[] = [];
  categoriesLoading = true;

  ngOnInit() {
    this.collectionService.getDataByCollectionId(CollectionNames.Categories)
      .subscribe({
        next: cats => {
          this.categories = cats;
          this.categoriesLoading = false;
        },
        error: () => { this.categoriesLoading = false; },
      });
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes['editItem']) {
      if (this.editItem) {
        const d = this.editItem.data;
        this.form = {
          title: d.title,
          description: d.description,
          image_url: d.image_url ?? '',
          price: d.price,
          pricing_model: d.pricing_model,
          duration_minutes: d.duration_minutes,
          category_id: d.category_id ?? null,
          service_radius_km: d.service_radius_km ?? null,
          tags_raw: (d.tags ?? []).join(', '),
          is_active: d.is_active,
        };
      } else {
        this.form = { ...EMPTY_FORM };
      }
      this.error = '';
    }
  }

  applySuggestion(s: ServiceSuggestion) {
    this.form.title = s.title;
    this.form.description = s.description;
    this.form.price = s.price;
    this.form.pricing_model = s.pricing_model;
    this.form.duration_minutes = s.duration_minutes;
    this.form.tags_raw = s.tags.join(', ');
    this.suggestionsOpen = false;
    this.error = '';
  }

  onImageChange(files: FileList | null) {
    if (!files || !files.length) return;
    this.imageUploading = true;
    this.uploadService.onUpload(files, (url) => {
      this.form.image_url = url;
      this.imageUploading = false;
    });
  }

  submit() {
    this.error = '';
    if (!this.form.title.trim()) { this.error = 'Title is required.'; return; }
    if (!this.form.description.trim()) { this.error = 'Description is required.'; return; }
    if (!this.form.price || this.form.price <= 0) { this.error = 'Price must be greater than 0.'; return; }
    this.submitted.emit(this.form);
  }
}
