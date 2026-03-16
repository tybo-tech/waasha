import {
  Component, Input, Output, EventEmitter, OnChanges, SimpleChanges, OnInit, inject,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { LucideAngularModule, Lightbulb, Tag } from 'lucide-angular';
import { ICollectionData } from '../../../../models/ICollection';
import { ServiceData, PricingModel } from '../../../../models/service.model';
import { CategoryData } from '../../../../models/category.model';
import { ServiceSuggestionsComponent, ServiceSuggestion } from './service-suggestions.component';
import { CollectionDataService } from '../../../../services/collection.data.service';
import { CollectionNames } from '../../../../models/ICollection';

export interface ServiceFormValue {
  title: string;
  description: string;
  price: number | null;
  pricing_model: PricingModel;
  duration_minutes: number | null;
  category_id: number | null;
  service_radius_km: number | null;
  tags_raw: string;   // comma-separated, split on save
  is_active: boolean;
}

const EMPTY_FORM: ServiceFormValue = {
  title: '', description: '', price: null, pricing_model: 'fixed',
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
    <p class="text-white/30 text-xs">Fill in the details below or use a quick pick</p>
    <button type="button" (click)="suggestionsOpen = !suggestionsOpen"
            class="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition cursor-pointer"
            [ngClass]="suggestionsOpen
              ? 'border-[#14F1C6]/40 bg-[#14F1C6]/10 text-[#14F1C6]'
              : 'border-white/10 text-white/40 hover:text-white/70 hover:bg-white/4'">
      <lucide-icon [img]="Lightbulb" [size]="13"></lucide-icon>
      {{ suggestionsOpen ? 'Hide' : 'Suggestions' }}
    </button>
  </div>

  <!-- Suggestions panel overlay -->
  @if (suggestionsOpen) {
    <div class="absolute inset-0 z-10 rounded-2xl overflow-hidden"
         style="background-color:#121821">
      <app-service-suggestions
        (closed)="suggestionsOpen = false"
        (picked)="applySuggestion($event)">
      </app-service-suggestions>
    </div>
  }

  <!-- Title -->
  <div>
    <label class="block text-white/50 text-xs font-medium mb-1.5 uppercase tracking-wider">Service Title *</label>
    <input type="text" [(ngModel)]="form.title" name="title" required
           placeholder="e.g. Women's Haircut & Style"
           class="w-full bg-[#0B0F14] border border-white/10 rounded-xl px-4 py-3 text-white/80 text-sm placeholder-white/20 focus:outline-none focus:border-[#14F1C6]/50 transition" />
  </div>

  <!-- Description -->
  <div>
    <label class="block text-white/50 text-xs font-medium mb-1.5 uppercase tracking-wider">Description *</label>
    <textarea [(ngModel)]="form.description" name="description" rows="3" required
              placeholder="What does your service include?"
              class="w-full bg-[#0B0F14] border border-white/10 rounded-xl px-4 py-3 text-white/80 text-sm placeholder-white/20 focus:outline-none focus:border-[#14F1C6]/50 transition resize-none"></textarea>
  </div>

  <!-- Category dropdown -->
  <div>
    <label class="block text-white/50 text-xs font-medium mb-1.5 uppercase tracking-wider">Category *</label>
    @if (categoriesLoading) {
      <div class="w-full bg-[#0B0F14] border border-white/10 rounded-xl px-4 py-3 text-white/25 text-sm flex items-center gap-2">
        <div class="w-3.5 h-3.5 border-2 border-white/20 border-t-white/50 rounded-full animate-spin"></div>
        Loading categories…
      </div>
    } @else if (categories.length === 0) {
      <div class="w-full bg-[#0B0F14] border border-white/10 rounded-xl px-4 py-3 text-white/25 text-sm">
        No categories yet — ask your admin to add some.
      </div>
    } @else {
      <div class="relative">
        <select [(ngModel)]="form.category_id" name="category_id"
                class="w-full appearance-none bg-[#0B0F14] border border-white/10 rounded-xl px-4 py-3 text-white/80 text-sm focus:outline-none focus:border-[#14F1C6]/50 transition cursor-pointer pr-10">
          <option [ngValue]="null" disabled>Select a category</option>
          @for (cat of categories; track cat.id) {
            <option [ngValue]="cat.id">{{ cat.data.name }}</option>
          }
        </select>
        <lucide-icon [img]="Tag" [size]="14"
                     class="absolute right-3.5 top-1/2 -translate-y-1/2 text-white/30 pointer-events-none"></lucide-icon>
      </div>
    }
  </div>

  <!-- Price + Pricing model -->
  <div class="grid grid-cols-2 gap-3">
    <div>
      <label class="block text-white/50 text-xs font-medium mb-1.5 uppercase tracking-wider">Price (R) *</label>
      <input type="number" [(ngModel)]="form.price" name="price" min="0" required
             placeholder="0"
             class="w-full bg-[#0B0F14] border border-white/10 rounded-xl px-4 py-3 text-white/80 text-sm placeholder-white/20 focus:outline-none focus:border-[#14F1C6]/50 transition" />
    </div>
    <div>
      <label class="block text-white/50 text-xs font-medium mb-1.5 uppercase tracking-wider">Pricing</label>
      <select [(ngModel)]="form.pricing_model" name="pricing_model"
              class="w-full appearance-none bg-[#0B0F14] border border-white/10 rounded-xl px-4 py-3 text-white/80 text-sm focus:outline-none focus:border-[#14F1C6]/50 transition cursor-pointer">
        <option value="fixed">Fixed Price</option>
        <option value="hourly">Per Hour</option>
        <option value="starting_at">Starting At</option>
      </select>
    </div>
  </div>

  <!-- Duration + Radius -->
  <div class="grid grid-cols-2 gap-3">
    <div>
      <label class="block text-white/50 text-xs font-medium mb-1.5 uppercase tracking-wider">Duration (min)</label>
      <input type="number" [(ngModel)]="form.duration_minutes" name="duration_minutes" min="5"
             placeholder="60"
             class="w-full bg-[#0B0F14] border border-white/10 rounded-xl px-4 py-3 text-white/80 text-sm placeholder-white/20 focus:outline-none focus:border-[#14F1C6]/50 transition" />
    </div>
    <div>
      <label class="block text-white/50 text-xs font-medium mb-1.5 uppercase tracking-wider">Travel Radius (km)</label>
      <input type="number" [(ngModel)]="form.service_radius_km" name="service_radius_km" min="0"
             placeholder="10"
             class="w-full bg-[#0B0F14] border border-white/10 rounded-xl px-4 py-3 text-white/80 text-sm placeholder-white/20 focus:outline-none focus:border-[#14F1C6]/50 transition" />
    </div>
  </div>

  <!-- Tags -->
  <div>
    <label class="block text-white/50 text-xs font-medium mb-1.5 uppercase tracking-wider">Tags</label>
    <input type="text" [(ngModel)]="form.tags_raw" name="tags_raw"
           placeholder="haircut, style, blowdry  (comma-separated)"
           class="w-full bg-[#0B0F14] border border-white/10 rounded-xl px-4 py-3 text-white/80 text-sm placeholder-white/20 focus:outline-none focus:border-[#14F1C6]/50 transition" />
  </div>

  <!-- Active toggle -->
  <label class="flex items-center gap-3 cursor-pointer select-none">
    <div class="relative">
      <input type="checkbox" [(ngModel)]="form.is_active" name="is_active" class="sr-only">
      <div class="w-10 h-6 rounded-full transition"
           [ngClass]="form.is_active ? 'bg-[#14F1C6]/30' : 'bg-white/10'">
        <div class="absolute top-1 w-4 h-4 rounded-full transition-all"
             [ngClass]="form.is_active ? 'left-5 bg-[#14F1C6]' : 'left-1 bg-white/40'"></div>
      </div>
    </div>
    <span class="text-white/60 text-sm">List this service as active</span>
  </label>

  <!-- Error -->
  @if (error) {
    <p class="text-red-400 text-sm bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-3">{{ error }}</p>
  }

  <!-- Actions -->
  <div class="flex gap-3 pt-1">
    <button type="button" (click)="cancelled.emit()"
            class="flex-1 py-2.5 rounded-xl border border-white/10 text-white/50 text-sm font-medium hover:bg-white/4 transition cursor-pointer">
      Cancel
    </button>
    <button type="submit" [disabled]="saving"
            class="flex-1 py-2.5 rounded-xl bg-[#14F1C6]/15 border border-[#14F1C6]/25 text-[#14F1C6] text-sm font-semibold hover:bg-[#14F1C6]/25 transition disabled:opacity-40 cursor-pointer">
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

  form: ServiceFormValue = { ...EMPTY_FORM };
  suggestionsOpen = false;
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

  submit() {
    this.error = '';
    if (!this.form.title.trim()) { this.error = 'Title is required.'; return; }
    if (!this.form.description.trim()) { this.error = 'Description is required.'; return; }
    if (!this.form.price || this.form.price <= 0) { this.error = 'Price must be greater than 0.'; return; }
    this.submitted.emit(this.form);
  }
}
