import { Component, Input, Output, EventEmitter, OnChanges, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  LucideAngularModule,
  Tag, Scissors, Wrench, Sparkles, Dumbbell, Zap, Car,
  Home, Heart, Camera, Music, Briefcase, Truck, Star, Lightbulb,
} from 'lucide-angular';
import { ICollectionData } from '../../../../models/ICollection';
import { CategoryData } from '../../../../models/category.model';
import { CategorySuggestionsComponent, SuggestionPick } from './category-suggestions.component';

// ── Shared exports (also consumed by the list component) ────────────────────

export interface CategoryFormValue {
  name: string;
  slug: string;
  icon: string;
  description: string;
  color: string;
  parent_id: number;
}

export const CATEGORY_ICON_OPTIONS: { key: string; icon: any }[] = [
  { key: 'scissors',  icon: Scissors  },
  { key: 'wrench',    icon: Wrench    },
  { key: 'sparkles',  icon: Sparkles  },
  { key: 'dumbbell',  icon: Dumbbell  },
  { key: 'car',       icon: Car       },
  { key: 'zap',       icon: Zap       },
  { key: 'tag',       icon: Tag       },
  { key: 'home',      icon: Home      },
  { key: 'heart',     icon: Heart     },
  { key: 'camera',    icon: Camera    },
  { key: 'music',     icon: Music     },
  { key: 'briefcase', icon: Briefcase },
  { key: 'truck',     icon: Truck     },
  { key: 'star',      icon: Star      },
];

export const CATEGORY_ICON_MAP: Record<string, any> = Object.fromEntries(
  CATEGORY_ICON_OPTIONS.map(o => [o.key, o.icon])
);

const EMPTY_FORM: CategoryFormValue = {
  name: '', slug: '', icon: 'tag', description: '', color: '#3B82F6', parent_id: 0,
};

// ── Component ────────────────────────────────────────────────────────────────

@Component({
  selector: 'app-category-form',
  standalone: true,
  host: { class: 'relative block' },
  imports: [CommonModule, FormsModule, LucideAngularModule, CategorySuggestionsComponent],
  template: `
    <!-- Suggestions panel (slides in over the form) -->
    @if (showSuggestions) {
      <div class="absolute inset-0 z-10 flex flex-col" style="background-color:#121821">
        <app-category-suggestions
          (selected)="applySuggestion($event)"
          (closed)="showSuggestions = false">
        </app-category-suggestions>
      </div>
    }

    <div class="p-5 sm:p-6 space-y-5">

      <!-- Name -->
      <div>
        <div class="flex items-center justify-between mb-1.5">
          <label class="text-white/50 text-xs">
            Category Name <span class="text-red-400">*</span>
          </label>
          <button type="button" (click)="showSuggestions = true"
                  title="Browse category suggestions"
                  class="flex items-center gap-1 px-2 py-1 rounded-lg text-[#14F1C6]/70 hover:text-[#14F1C6] hover:bg-[#14F1C6]/8 transition-all text-[11px] cursor-pointer">
            <lucide-icon [img]="Lightbulb" [size]="12"></lucide-icon>
            <span>Suggestions</span>
          </button>
        </div>
        <input [(ngModel)]="form.name" (input)="onNameInput()" placeholder="e.g. Hair & Beauty"
               class="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2.5 text-white/80 text-sm outline-none focus:border-[#3B82F6]/60 transition-colors">
      </div>

      <!-- Slug -->
      <div>
        <label class="text-white/50 text-xs mb-1.5 block">Slug</label>
        <input [(ngModel)]="form.slug" placeholder="hair-beauty"
               class="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2.5 text-white/40 text-sm outline-none focus:border-[#3B82F6]/60 transition-colors font-mono">
      </div>

      <!-- Description -->
      <div>
        <label class="text-white/50 text-xs mb-1.5 block">Description</label>
        <textarea [(ngModel)]="form.description" rows="2"
                  placeholder="Brief description of this category…"
                  class="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2.5 text-white/80 text-sm outline-none focus:border-[#3B82F6]/60 transition-colors resize-none"></textarea>
      </div>

      <!-- Icon picker -->
      <div>
        <label class="text-white/50 text-xs mb-2 block">Icon</label>
        <div class="flex flex-wrap gap-2">
          @for (opt of iconOptions; track opt.key) {
            <button type="button" (click)="form.icon = opt.key"
                    class="p-2.5 rounded-xl border transition-all cursor-pointer"
                    [ngClass]="form.icon === opt.key
                      ? 'border-[#3B82F6]/60 bg-[#3B82F6]/10'
                      : 'border-white/8 bg-white/4 hover:bg-white/8 hover:border-white/15'">
              <lucide-icon [img]="opt.icon" [size]="16"
                           [style.color]="form.icon === opt.key ? '#3B82F6' : '#6B7280'"></lucide-icon>
            </button>
          }
        </div>
      </div>

      <!-- Colour swatches -->
      <div>
        <label class="text-white/50 text-xs mb-2 block">Colour</label>
        <div class="flex gap-2.5 flex-wrap items-center">
          @for (c of colorOptions; track c) {
            <button type="button" (click)="form.color = c"
                    class="w-7 h-7 rounded-full border-2 transition-all cursor-pointer"
                    [style.background]="c"
                    [ngClass]="form.color === c ? 'border-white/90 scale-110' : 'border-transparent hover:scale-105'">
            </button>
          }
        </div>
      </div>

      <!-- Parent category -->
      <div>
        <label class="text-white/50 text-xs mb-1.5 block">
          Parent Category <span class="text-white/20 ml-1">optional — for subcategories</span>
        </label>
        <select [(ngModel)]="form.parent_id"
                class="w-full bg-[#0B0F14] border border-white/10 rounded-xl px-3 py-2.5 text-white/70 text-sm outline-none focus:border-[#3B82F6]/60 transition-colors cursor-pointer">
          <option [ngValue]="0">None (top-level)</option>
          @for (cat of categories; track cat.id) {
            @if (!editing || cat.id !== editing.id) {
              <option [ngValue]="cat.id">{{ cat.data.name }}</option>
            }
          }
        </select>
      </div>

      <!-- Live preview -->
      <div class="rounded-xl border border-white/5 p-3.5 flex items-center gap-3" style="background-color:#0B0F14">
        <div class="w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0"
             [style.background]="hexToRgba(form.color, 0.14)">
          <lucide-icon [img]="iconMap[form.icon] || Tag" [size]="18" [style.color]="form.color"></lucide-icon>
        </div>
        <div class="min-w-0">
          <p class="text-white/70 text-sm font-medium truncate">{{ form.name || 'Category Name' }}</p>
          <p class="text-white/30 text-xs truncate">{{ form.description || 'Description' }}</p>
        </div>
      </div>

      <!-- Actions -->
      <div class="flex gap-2.5 pt-2 pb-4">
        <button type="button" (click)="cancel.emit()"
                class="flex-1 px-4 py-2.5 rounded-xl border border-white/10 text-white/50 text-sm hover:bg-white/5 transition-colors cursor-pointer">
          Cancel
        </button>
        <button type="button" (click)="submit()" [disabled]="!form.name || saving"
                class="flex-1 px-4 py-2.5 rounded-xl bg-[#3B82F6] text-white text-sm font-semibold hover:bg-blue-500 transition-colors disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer">
          {{ saving ? 'Saving…' : (editing ? 'Update Category' : 'Add Category') }}
        </button>
      </div>

    </div>
  `,
})
export class CategoryFormComponent implements OnChanges {
  @Input() categories: ICollectionData<CategoryData>[] = [];
  @Input() editing: ICollectionData<CategoryData> | null = null;
  @Input() saving = false;
  @Output() save = new EventEmitter<CategoryFormValue>();
  @Output() cancel = new EventEmitter<void>();

  form: CategoryFormValue = { ...EMPTY_FORM };

  readonly Tag = Tag;
  readonly Lightbulb = Lightbulb;
  showSuggestions = false;

  readonly iconOptions = CATEGORY_ICON_OPTIONS;
  readonly iconMap = CATEGORY_ICON_MAP;
  readonly colorOptions = [
    '#3B82F6', '#14F1C6', '#7C5CFF', '#22C55E',
    '#EF4444', '#F59E0B', '#EC4899', '#FBBF24',
  ];

  ngOnChanges(changes: SimpleChanges) {
    if (changes['editing']) {
      const cat = this.editing;
      this.form = cat
        ? {
            name: cat.data.name,
            slug: cat.data.slug,
            icon: cat.data.icon,
            description: cat.data.description,
            color: cat.data.color,
            parent_id: cat.parent_id,
          }
        : { ...EMPTY_FORM };
    }
  }

  applySuggestion(s: SuggestionPick) {
    if (s.name)        this.form.name        = s.name;
    if (s.slug)        this.form.slug        = s.slug;
    if (s.icon)        this.form.icon        = s.icon;
    if (s.color)       this.form.color       = s.color;
    if (s.description) this.form.description = s.description;
    this.showSuggestions = false;
  }

  onNameInput() {
    this.form.slug = this.form.name
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
  }

  hexToRgba(hex: string, alpha: number): string {
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    return `rgba(${r},${g},${b},${alpha})`;
  }

  submit() {
    if (!this.form.name) return;
    this.save.emit({ ...this.form });
  }
}
