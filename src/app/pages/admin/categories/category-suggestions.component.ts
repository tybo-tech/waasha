import { Component, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LucideAngularModule, X, Scissors, Wrench, Sparkles, Dumbbell, Zap, Car, Home, Heart, Camera, Briefcase, Truck, Star, Tag } from 'lucide-angular';
import { CATEGORY_ICON_MAP } from './category-form.component';

export interface SuggestionPick {
  name: string;
  slug: string;
  icon: string;
  color: string;
  description: string;
}

interface SuggestionGroup {
  group: string;
  items: SuggestionPick[];
}

export const CATEGORY_SUGGESTIONS: SuggestionGroup[] = [
  {
    group: 'Beauty & Wellness',
    items: [
      { name: 'Hair & Beauty',      slug: 'hair-beauty',      icon: 'scissors',  color: '#7C5CFF', description: 'Haircuts, styling, colouring and beauty treatments' },
      { name: 'Nails & Manicure',   slug: 'nails-manicure',   icon: 'sparkles',  color: '#EC4899', description: 'Manicures, pedicures and nail art' },
      { name: 'Makeup & Cosmetics', slug: 'makeup-cosmetics', icon: 'sparkles',  color: '#F59E0B', description: 'Professional makeup for events and everyday' },
      { name: 'Skincare & Facials', slug: 'skincare-facials', icon: 'heart',     color: '#14F1C6', description: 'Facials, skin treatments and rejuvenation' },
      { name: 'Massage & Spa',      slug: 'massage-spa',      icon: 'heart',     color: '#7C5CFF', description: 'Relaxation, therapeutic and sports massage' },
    ],
  },
  {
    group: 'Home Services',
    items: [
      { name: 'Home Cleaning',   slug: 'home-cleaning',   icon: 'sparkles', color: '#3B82F6', description: 'Deep cleaning, regular cleaning and spring cleaning' },
      { name: 'Plumbing',        slug: 'plumbing',        icon: 'wrench',   color: '#3B82F6', description: 'Leaks, installations and emergency plumbing' },
      { name: 'Electrical',      slug: 'electrical',      icon: 'zap',      color: '#FBBF24', description: 'Wiring, installations and electrical repairs' },
      { name: 'Home Repairs',    slug: 'home-repairs',    icon: 'wrench',   color: '#22C55E', description: 'General maintenance, painting and repairs' },
      { name: 'Garden & Lawn',   slug: 'garden-lawn',     icon: 'home',     color: '#22C55E', description: 'Lawn mowing, gardening and landscaping' },
    ],
  },
  {
    group: 'Health & Fitness',
    items: [
      { name: 'Personal Training', slug: 'personal-training', icon: 'dumbbell',  color: '#22C55E', description: 'One-on-one fitness coaching at home or gym' },
      { name: 'Yoga & Pilates',    slug: 'yoga-pilates',      icon: 'dumbbell',  color: '#14F1C6', description: 'Yoga, pilates and mindfulness sessions' },
      { name: 'Nutrition',         slug: 'nutrition',          icon: 'heart',     color: '#EF4444', description: 'Diet plans, meal prep and nutritional consultations' },
    ],
  },
  {
    group: 'Automotive',
    items: [
      { name: 'Car Wash & Valet', slug: 'car-wash-valet', icon: 'car',   color: '#3B82F6', description: 'Mobile car wash, detailing and valeting' },
      { name: 'Auto Mechanic',    slug: 'auto-mechanic',  icon: 'wrench', color: '#F59E0B', description: 'On-site repairs, servicing and diagnostics' },
      { name: 'Towing & Recovery',slug: 'towing-recovery',icon: 'truck',  color: '#EF4444', description: 'Emergency towing and roadside assistance' },
    ],
  },
  {
    group: 'Professional Services',
    items: [
      { name: 'Photography',      slug: 'photography',       icon: 'camera',    color: '#7C5CFF', description: 'Events, portraits and product photography' },
      { name: 'Tutoring',         slug: 'tutoring',           icon: 'briefcase', color: '#3B82F6', description: 'Academic tutoring and skills coaching' },
      { name: 'Event Planning',   slug: 'event-planning',     icon: 'star',      color: '#F59E0B', description: 'Weddings, corporate events and parties' },
    ],
  },
];

@Component({
  selector: 'app-category-suggestions',
  standalone: true,
  imports: [CommonModule, LucideAngularModule],
  template: `
    <div class="flex flex-col h-full">

      <!-- Header -->
      <div class="flex items-center justify-between px-5 py-4 border-b border-white/5 flex-shrink-0">
        <div>
          <p class="text-white/80 font-semibold text-sm">Quick Pick</p>
          <p class="text-white/30 text-xs mt-0.5">Tap a category to fill the form instantly</p>
        </div>
        <button (click)="closed.emit()"
                class="p-1.5 rounded-lg text-white/30 hover:text-white/60 hover:bg-white/5 transition-colors cursor-pointer">
          <lucide-icon [img]="X" [size]="16"></lucide-icon>
        </button>
      </div>

      <!-- Scrollable list -->
      <div class="flex-1 overflow-y-auto px-4 py-4 space-y-5">
        @for (group of groups; track group.group) {
          <div>
            <p class="text-white/20 text-[10px] font-semibold uppercase tracking-widest mb-2 px-1">
              {{ group.group }}
            </p>
            <div class="space-y-1.5">
              @for (item of group.items; track item.slug) {
                <button type="button" (click)="pick(item)"
                        class="w-full flex items-center gap-3 px-3.5 py-3 rounded-xl border border-white/5 hover:border-white/12 hover:bg-white/3 transition-all text-left cursor-pointer group">

                  <!-- colour dot + icon -->
                  <div class="w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0"
                       [style.background]="hexToRgba(item.color, 0.13)">
                    <lucide-icon [img]="iconMap[item.icon] || Tag" [size]="16"
                                 [style.color]="item.color"></lucide-icon>
                  </div>

                  <div class="flex-1 min-w-0">
                    <p class="text-white/75 text-sm font-medium group-hover:text-white/90 transition-colors truncate">
                      {{ item.name }}
                    </p>
                    <p class="text-white/25 text-xs truncate mt-0.5">{{ item.description }}</p>
                  </div>

                  <!-- colour swatch -->
                  <div class="w-3 h-3 rounded-full flex-shrink-0 opacity-60"
                       [style.background]="item.color"></div>

                </button>
              }
            </div>
          </div>
        }
      </div>

    </div>
  `,
})
export class CategorySuggestionsComponent {
  @Output() selected = new EventEmitter<SuggestionPick>();
  @Output() closed = new EventEmitter<void>();

  readonly X = X;
  readonly Tag = Tag;
  readonly groups = CATEGORY_SUGGESTIONS;
  readonly iconMap = CATEGORY_ICON_MAP;

  pick(item: SuggestionPick) {
    this.selected.emit({
      name: item.name,
      slug: item.slug,
      icon: item.icon,
      color: item.color,
      description: item.description,
    });
  }

  hexToRgba(hex: string, alpha: number): string {
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    return `rgba(${r},${g},${b},${alpha})`;
  }
}
