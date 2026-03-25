import { Component, inject, signal, computed, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { LucideAngularModule, Search, Tag } from 'lucide-angular';
import { CollectionDataService } from '../../../../services/collection.data.service';
import { CollectionNames, ICollectionData } from '../../../../models/ICollection';
import { ServiceData } from '../../../../models/service.model';
import { CategoryData } from '../../../../models/category.model';
import { BookNowComponent } from '../book-now/book-now.component';
import { ServiceCardComponent } from '../../../../shared/components/service-card/service-card.component';
import { CATEGORY_ICON_MAP } from '../../admin/categories/category-form.component';

@Component({
  selector: 'app-customer-discover',
  standalone: true,
  imports: [CommonModule, FormsModule, LucideAngularModule, BookNowComponent, ServiceCardComponent],
  template: `
    <!-- Book-now drawer -->
    <app-book-now
      [service]="selectedService()"
      [open]="bookNowOpen()"
      (booked)="onBooked()"
      (closed)="onBookNowClosed()">
    </app-book-now>

    <!-- Search -->
    <div class="relative mb-5">
      <lucide-icon [img]="Search" [size]="17" class="absolute left-4 top-1/2 -translate-y-1/2 text-white/30 pointer-events-none"></lucide-icon>
      <input [(ngModel)]="searchQuery"
             placeholder="Search for services — cleaning, plumbing, haircut…"
             class="w-full bg-[#121821] border border-white/8 rounded-2xl pl-11 pr-4 py-3.5 text-white/70 text-sm placeholder-white/25 outline-none focus:border-[#7C5CFF]/50 transition">
    </div>

    <!-- Distance + sort controls -->
    <div class="grid sm:grid-cols-2 gap-3 mb-5">
      <div class="rounded-xl border border-white/8 px-3.5 py-2.5" style="background-color:#121821">
        <div class="flex items-center justify-between mb-1.5">
          <p class="text-white/55 text-[11px] font-semibold uppercase tracking-wider">Distance</p>
          <p class="text-[#0e7975] text-xs font-semibold">Up to {{ maxDistanceKm() }} km</p>
        </div>
        <input type="range" min="5" max="100" step="5"
               [ngModel]="maxDistanceKm()" (ngModelChange)="maxDistanceKm.set(+$event)"
               class="w-full accent-[#0e7975] cursor-pointer">
      </div>

      <div class="rounded-xl border border-white/8 px-3.5 py-2.5" style="background-color:#121821">
        <p class="text-white/55 text-[11px] font-semibold uppercase tracking-wider mb-1.5">Sort</p>
        <select [ngModel]="sortMode()" (ngModelChange)="sortMode.set($event)"
                class="w-full bg-transparent text-white/80 text-sm outline-none cursor-pointer">
          <option value="relevance">Relevance</option>
          <option value="nearest">Nearest first</option>
        </select>
      </div>
    </div>

    <!-- Categories filter -->
    <h2 class="text-white/60 text-xs font-semibold tracking-widest uppercase mb-3">Browse by Category</h2>

    @if (loading()) {
      <!-- Category skeletons -->
      <div class="flex gap-2 flex-wrap mb-6">
        @for (_ of [1,2,3,4,5,6]; track $index) {
          <div class="h-8 w-24 rounded-xl bg-white/5 animate-pulse"></div>
        }
      </div>
    } @else {
      <div class="flex gap-2 flex-wrap mb-6">

        <!-- All chip -->
        <button (click)="selectedCategoryId.set(0)"
                class="flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs font-medium transition cursor-pointer"
                [ngClass]="selectedCategoryId() === 0
                  ? 'border-[#7C5CFF]/40 bg-[#7C5CFF]/10 text-white/90'
                  : 'border-white/5 text-white/40 hover:text-white/70 hover:bg-white/4'">
          <lucide-icon [img]="Tag" [size]="13"></lucide-icon>
          All
          <span class="text-[10px] opacity-60">{{ rawServices().length }}</span>
        </button>

        @for (cat of sortedCategories(); track cat.id) {
          <button (click)="toggleCategory(cat.id)"
                  class="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-medium transition cursor-pointer"
                  [ngClass]="selectedCategoryId() === cat.id
                    ? 'border-white/20 text-white/90'
                    : 'border-white/5 text-white/40 hover:text-white/70 hover:bg-white/4'"
                  [style.background-color]="selectedCategoryId() === cat.id ? hexToRgba(cat.data.color, 0.14) : ''"
                  [style.border-color]="selectedCategoryId() === cat.id ? hexToRgba(cat.data.color, 0.4) : ''">

            <!-- Image or icon -->
            @if (cat.data.image_url) {
              <img [src]="cat.data.image_url" class="w-4 h-4 rounded object-cover flex-shrink-0" [alt]="cat.data.name">
            } @else {
              <lucide-icon [img]="iconMap[cat.data.icon] || Tag" [size]="13"
                           [style.color]="selectedCategoryId() === cat.id ? cat.data.color : ''"></lucide-icon>
            }

            {{ cat.data.name }}

            @if (cat.serviceCount > 0) {
              <span class="text-[10px] opacity-60">{{ cat.serviceCount }}</span>
            }
          </button>
        }
      </div>
    }

    <!-- Services list header -->
    <div class="flex items-center justify-between mb-3">
      <h2 class="text-white/60 text-xs font-semibold tracking-widest uppercase">
        {{ selectedCategoryName() || 'All Services' }}
      </h2>
      @if (selectedCategoryId() !== 0) {
        <button (click)="selectedCategoryId.set(0)" class="text-white/30 text-xs hover:text-white/60 transition cursor-pointer">
          Clear filter
        </button>
      }
    </div>

    <!-- Loading -->
    @if (loading()) {
      <div class="flex items-center justify-center py-16">
        <div class="w-6 h-6 border-2 border-[#7C5CFF]/30 border-t-[#7C5CFF] rounded-full animate-spin"></div>
      </div>
    }

    <!-- Empty -->
    @else if (filteredServices().length === 0) {
      <div class="rounded-2xl border border-white/5 p-10 text-center" style="background-color:#121821">
        <div class="w-12 h-12 rounded-2xl bg-[#7C5CFF]/10 flex items-center justify-center mx-auto mb-3">
          <lucide-icon [img]="Search" [size]="20" class="text-[#7C5CFF]"></lucide-icon>
        </div>
        <p class="text-white/50 text-sm">No services found</p>
        <p class="text-white/25 text-xs mt-1">Try a different search or category</p>
      </div>
    }

    <!-- Services grid -->
    @else {
      <div class="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-3">
        @for (s of filteredServices(); track s.id) {
          <app-service-card
            [service]="s"
            mode="customer"
            (bookClicked)="openBookNow($event)">
          </app-service-card>
        }
      </div>
    }
  `,
})
export class CustomerDiscoverComponent implements OnInit {
  private collectionService = inject(CollectionDataService);
  private router = inject(Router);

  readonly Search = Search;
  readonly Tag = Tag;
  readonly iconMap = CATEGORY_ICON_MAP;

  searchQuery = '';
  loading = signal(true);
  rawServices = signal<ICollectionData<ServiceData>[]>([]);
  rawCategories = signal<ICollectionData<CategoryData>[]>([]);
  selectedCategoryId = signal<number>(0);
  maxDistanceKm = signal<number>(30);
  sortMode = signal<'relevance' | 'nearest'>('relevance');
  bookNowOpen = signal(false);
  selectedService = signal<ICollectionData<ServiceData> | null>(null);

  /** Categories sorted by number of active services (most → fewest) */
  sortedCategories = computed(() => {
    const services = this.rawServices();
    return this.rawCategories()
      .map(cat => ({
        ...cat,
        serviceCount: services.filter(s => s.data.category_id === cat.id).length,
      }))
      .sort((a, b) => b.serviceCount - a.serviceCount);
  });

  selectedCategoryName = computed(() => {
    const id = this.selectedCategoryId();
    if (!id) return '';
    return this.sortedCategories().find(c => c.id === id)?.data.name ?? '';
  });

  filteredServices = computed(() => {
    let list = this.rawServices();
    const catId = this.selectedCategoryId();
    if (catId) {
      list = list.filter(s => s.data.category_id === catId);
    }

    const maxDistance = this.maxDistanceKm();
    list = list.filter(s => (s.data.service_radius_km ?? 999) <= maxDistance);

    const q = this.searchQuery.toLowerCase().trim();
    if (q) {
      list = list.filter(s =>
        s.data.title?.toLowerCase().includes(q) ||
        s.data.description?.toLowerCase().includes(q) ||
        s.data.tags?.some(t => t.toLowerCase().includes(q))
      );
    }

    if (this.sortMode() === 'nearest') {
      list = [...list].sort((a, b) => (a.data.service_radius_km ?? 999) - (b.data.service_radius_km ?? 999));
    }

    return list;
  });

  ngOnInit() {
    let done = 0;
    const check = () => { if (++done === 2) this.loading.set(false); };

    this.collectionService.getDataByCollectionId(CollectionNames.Categories).subscribe({
      next: (data) => { this.rawCategories.set(data as ICollectionData<CategoryData>[]); check(); },
      error: check,
    });

    this.collectionService.list<ServiceData>(CollectionNames.Services, {
      sortBy: 'sort_order',
      sortOrder: 'ASC',
    }).subscribe({
      next: (data) => { this.rawServices.set(data.filter(s => s.data.is_active !== false)); check(); },
      error: check,
    });
  }

  toggleCategory(id: number) {
    this.selectedCategoryId.set(this.selectedCategoryId() === id ? 0 : id);
  }

  openBookNow(service: ICollectionData<ServiceData>) {
    this.selectedService.set(service);
    this.bookNowOpen.set(true);
  }

  onBooked() {
    this.bookNowOpen.set(false);
    this.selectedService.set(null);
    this.router.navigate(['/customer/bookings']);
  }

  onBookNowClosed() {
    this.bookNowOpen.set(false);
    this.selectedService.set(null);
  }

  hexToRgba(hex: string, alpha: number): string {
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    return `rgba(${r},${g},${b},${alpha})`;
  }
}
