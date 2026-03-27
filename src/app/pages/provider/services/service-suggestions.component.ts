import { Component, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  LucideAngularModule, X,
  Scissors, Sparkles, Heart, Dumbbell, Wrench, Zap, Car, Home,
  Camera, Briefcase, Star, Truck, Tag, Clock, DollarSign,
} from 'lucide-angular';
import { PricingModel } from '../../../../models/service.model';

export interface ServiceSuggestion {
  title: string;
  description: string;
  price: number;
  pricing_model: PricingModel;
  duration_minutes: number;
  tags: string[];
  /** Icon key that matches CATEGORY_ICON_MAP */
  icon: string;
  color: string;
}

interface SuggestionGroup {
  group: string;
  color: string;
  items: ServiceSuggestion[];
}

export const SERVICE_SUGGESTIONS: SuggestionGroup[] = [
  {
    group: 'Hair & Beauty',
    color: '#7C5CFF',
    items: [
      { title: "Women's Haircut & Style", description: 'Wash, cut and blow-dry to your desired style', price: 180, pricing_model: 'fixed', duration_minutes: 60, tags: ['haircut', 'style', 'blowdry'], icon: 'scissors', color: '#7C5CFF' },
      { title: "Men's Haircut", description: 'Classic or modern cut, includes wash and style',    price: 120, pricing_model: 'fixed', duration_minutes: 30, tags: ['haircut', 'mens', 'barber'],  icon: 'scissors', color: '#7C5CFF' },
      { title: 'Beard Trim & Shape',      description: 'Precision beard trim, shape and hot towel finish', price: 80, pricing_model: 'fixed', duration_minutes: 25, tags: ['beard', 'trim', 'barber'], icon: 'scissors', color: '#7C5CFF' },
      { title: 'Hair Coloring',           description: 'Full colour or highlights with treatment',           price: 300, pricing_model: 'starting_at', duration_minutes: 90, tags: ['colour', 'highlights', 'treatment'], icon: 'sparkles', color: '#EC4899' },
      { title: 'Braids & Locs',           description: 'Box braids, cornrows, twists and loc maintenance',  price: 350, pricing_model: 'starting_at', duration_minutes: 180, tags: ['braids', 'locs', 'natural'], icon: 'sparkles', color: '#F59E0B' },
    ],
  },
  {
    group: 'Nails & Skincare',
    color: '#EC4899',
    items: [
      { title: 'Manicure',          description: 'Nail shaping, cuticle care, buff and polish',             price: 120, pricing_model: 'fixed', duration_minutes: 45, tags: ['manicure', 'nails', 'polish'],   icon: 'sparkles', color: '#EC4899' },
      { title: 'Pedicure',          description: 'Full pedicure with soak, scrub, massage and polish',      price: 150, pricing_model: 'fixed', duration_minutes: 60, tags: ['pedicure', 'nails', 'feet'],     icon: 'sparkles', color: '#EC4899' },
      { title: 'Nail Extensions',   description: 'Acrylic or gel extensions with your choice of design',   price: 280, pricing_model: 'starting_at', duration_minutes: 90, tags: ['extensions', 'gel', 'acrylic'], icon: 'sparkles', color: '#EC4899' },
      { title: 'Facial Treatment',  description: 'Deep cleanse, exfoliation and hydration facial',          price: 250, pricing_model: 'fixed', duration_minutes: 60, tags: ['facial', 'skincare', 'cleanse'],  icon: 'heart',    color: '#14F1C6' },
      { title: 'Massage Therapy',   description: 'Swedish or deep tissue massage at your location',         price: 300, pricing_model: 'fixed', duration_minutes: 60, tags: ['massage', 'relaxation', 'therapy'], icon: 'heart', color: '#7C5CFF' },
    ],
  },
  {
    group: 'Home Services',
    color: '#3B82F6',
    items: [
      { title: 'Home Cleaning',      description: 'Thorough clean of your home, bathrooms and kitchen',     price: 350, pricing_model: 'fixed', duration_minutes: 180, tags: ['cleaning', 'home', 'domestic'],   icon: 'sparkles', color: '#3B82F6' },
      { title: 'Plumbing Repair',    description: 'Leaks, blockages, tap replacements and installations',   price: 450, pricing_model: 'starting_at', duration_minutes: 60, tags: ['plumbing', 'repair', 'leak'],    icon: 'wrench',   color: '#3B82F6' },
      { title: 'Electrical Work',    description: 'Wiring, plug points, lights and distribution boards',    price: 500, pricing_model: 'starting_at', duration_minutes: 60, tags: ['electrical', 'wiring', 'install'], icon: 'zap',    color: '#FBBF24' },
      { title: 'Lawn Mowing',        description: 'Lawn cutting, edging and light garden tidying',          price: 250, pricing_model: 'fixed', duration_minutes: 90, tags: ['garden', 'lawn', 'outdoor'],      icon: 'home',     color: '#22C55E' },
      { title: 'Painting & Repairs', description: 'Interior or exterior painting and minor repairs',        price: 600, pricing_model: 'starting_at', duration_minutes: 240, tags: ['painting', 'repairs', 'diy'],  icon: 'home',    color: '#F59E0B' },
    ],
  },
  {
    group: 'Health & Fitness',
    color: '#22C55E',
    items: [
      { title: 'Personal Training Session', description: 'One-on-one fitness session at home or gym',       price: 350, pricing_model: 'fixed', duration_minutes: 60, tags: ['fitness', 'training', 'exercise'],  icon: 'dumbbell', color: '#22C55E' },
      { title: 'Yoga Class',                description: 'Private yoga session — all levels welcome',        price: 280, pricing_model: 'fixed', duration_minutes: 60, tags: ['yoga', 'wellness', 'flexibility'], icon: 'dumbbell', color: '#14F1C6' },
      { title: 'Nutrition Consultation',    description: 'Personalised meal plan and dietary advice',        price: 400, pricing_model: 'fixed', duration_minutes: 60, tags: ['nutrition', 'diet', 'health'],     icon: 'heart',    color: '#EF4444' },
    ],
  },
  {
    group: 'Automotive',
    color: '#3B82F6',
    items: [
      { title: 'Car Wash & Valet',    description: 'Full exterior wash plus interior vacuum and wipe',      price: 200, pricing_model: 'fixed', duration_minutes: 60, tags: ['car', 'wash', 'valet'],     icon: 'car',   color: '#3B82F6' },
      { title: 'Full Detail & Polish', description: 'Complete detail — paint polish, interior deep clean', price: 850, pricing_model: 'fixed', duration_minutes: 180, tags: ['detail', 'polish', 'car'],  icon: 'car',   color: '#7C5CFF' },
    ],
  },
  {
    group: 'Professional',
    color: '#7C5CFF',
    items: [
      { title: 'Photography Session', description: 'Portrait, family or event photography at your location', price: 1200, pricing_model: 'starting_at', duration_minutes: 120, tags: ['photography', 'portrait', 'events'], icon: 'camera',    color: '#7C5CFF' },
      { title: 'Tutoring (per hour)', description: 'One-on-one academic or skills tutoring',                  price: 200,  pricing_model: 'hourly',      duration_minutes: 60,  tags: ['tutoring', 'education', 'coaching'],  icon: 'briefcase', color: '#3B82F6' },
    ],
  },
];

const ICON_MAP: Record<string, any> = {
  scissors: Scissors, sparkles: Sparkles, heart: Heart, dumbbell: Dumbbell,
  wrench: Wrench, zap: Zap, car: Car, home: Home, camera: Camera,
  briefcase: Briefcase, star: Star, truck: Truck, tag: Tag,
};

@Component({
  selector: 'app-service-suggestions',
  standalone: true,
  imports: [CommonModule, LucideAngularModule],
  template: `
<div class="flex flex-col h-full">

  <!-- Header -->
  <div class="flex items-center justify-between px-5 py-4 border-b border-[#eadfca] flex-shrink-0">
    <div>
      <p class="text-[#173634] font-semibold text-sm">Quick Pick</p>
      <p class="text-[#849390] text-xs mt-0.5">Tap a service to fill the form instantly</p>
    </div>
    <button (click)="closed.emit()"
            class="p-1.5 rounded-lg text-[#849390] hover:text-[#526664] hover:bg-[#f8f2e6] transition cursor-pointer">
      <lucide-icon [img]="X" [size]="16"></lucide-icon>
    </button>
  </div>

  <!-- Scrollable list -->
  <div class="flex-1 overflow-y-auto px-4 py-4 space-y-5">
    @for (group of groups; track group.group) {
      <div>
        <p class="text-[#aab5b3] text-[10px] font-semibold uppercase tracking-widest mb-2 px-1">
          {{ group.group }}
        </p>
        <div class="space-y-1.5">
          @for (item of group.items; track item.title) {
            <button type="button" (click)="pick(item)"
                    class="w-full flex items-center gap-3 px-3.5 py-3 rounded-xl border border-[#eadfca] hover:border-[#e7dcc7] hover:bg-[#f8f2e6] transition-all text-left cursor-pointer group">

              <!-- icon -->
              <div class="w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0"
                   [style.background]="hex(item.color, 0.13)">
                <lucide-icon [img]="iconMap[item.icon] || Tag" [size]="16" [style.color]="item.color"></lucide-icon>
              </div>

              <!-- text -->
              <div class="flex-1 min-w-0">
                <p class="text-[#244b48] text-sm font-medium group-hover:text-white/90 transition-colors truncate">
                  {{ item.title }}
                </p>
                <div class="flex items-center gap-3 mt-0.5">
                  <span class="text-[#95a2a0] text-xs flex items-center gap-1">
                    <lucide-icon [img]="DollarSign" [size]="10"></lucide-icon>
                    R {{ item.price | number:'1.0-0' }}
                  </span>
                  <span class="text-[#95a2a0] text-xs flex items-center gap-1">
                    <lucide-icon [img]="Clock" [size]="10"></lucide-icon>
                    {{ item.duration_minutes }} min
                  </span>
                </div>
              </div>

              <div class="w-3 h-3 rounded-full flex-shrink-0 opacity-60" [style.background]="item.color"></div>
            </button>
          }
        </div>
      </div>
    }
  </div>

</div>
  `,
})
export class ServiceSuggestionsComponent {
  @Output() closed = new EventEmitter<void>();
  @Output() picked = new EventEmitter<ServiceSuggestion>();

  readonly X = X;
  readonly DollarSign = DollarSign;
  readonly Clock = Clock;
  readonly Tag = Tag;
  readonly iconMap = ICON_MAP;
  readonly groups = SERVICE_SUGGESTIONS;

  pick(item: ServiceSuggestion) {
    this.picked.emit(item);
    this.closed.emit();
  }

  hex(color: string, alpha: number): string {
    const r = parseInt(color.slice(1, 3), 16);
    const g = parseInt(color.slice(3, 5), 16);
    const b = parseInt(color.slice(5, 7), 16);
    return `rgba(${r},${g},${b},${alpha})`;
  }
}
