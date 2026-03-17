import { Component, inject, signal, computed, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import {
  LucideAngularModule,
  Search,
  Scissors, Wrench, Sparkles, Dumbbell, Zap, Car,
  Camera, BookOpen, Truck, Home, Shield, Coffee,
} from 'lucide-angular';
import { CollectionDataService } from '../../../../services/collection.data.service';
import { CollectionNames, ICollectionData } from '../../../../models/ICollection';
import { ServiceData } from '../../../../models/service.model';
import { BookNowComponent } from '../book-now/book-now.component';
import { ServiceCardComponent } from '../../../../shared/components/service-card/service-card.component';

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

    <!-- Categories filter -->
    <h2 class="text-white/60 text-xs font-semibold tracking-widest uppercase mb-3">Browse by Category</h2>
    <div class="flex gap-2 flex-wrap mb-6">
      @for (cat of categories; track cat.name) {
        <button (click)="filterByCategory(cat.name)"
                class="flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs font-medium transition cursor-pointer"
                [ngClass]="selectedCategory() === cat.name
                  ? 'border-white/20 bg-white/8 text-white/90'
                  : 'border-white/5 text-white/40 hover:text-white/70 hover:bg-white/4'"
                [style.background-color]="selectedCategory() === cat.name ? cat.bg : ''">
          <lucide-icon [img]="cat.icon" [size]="13" [style.color]="cat.color"></lucide-icon>
          {{ cat.name }}
        </button>
      }
    </div>

    <!-- Services list header -->
    <div class="flex items-center justify-between mb-3">
      <h2 class="text-white/60 text-xs font-semibold tracking-widest uppercase">
        {{ selectedCategory() || 'All Services' }}
      </h2>
      @if (selectedCategory()) {
        <button (click)="selectedCategory.set('')" class="text-white/30 text-xs hover:text-white/60 transition cursor-pointer">Clear filter</button>
      }
    </div>

    <!-- Loading -->
    @if (servicesLoading()) {
      <div class="flex items-center justify-center py-16">
        <div class="w-6 h-6 border-2 border-[#7C5CFF]/30 border-t-[#7C5CFF] rounded-full animate-spin"></div>
      </div>
    }

    <!-- Empty -->
    @if (!servicesLoading() && filteredServices().length === 0) {
      <div class="rounded-2xl border border-white/5 p-10 text-center" style="background-color:#121821">
        <div class="w-12 h-12 rounded-2xl bg-[#7C5CFF]/10 flex items-center justify-center mx-auto mb-3">
          <lucide-icon [img]="Search" [size]="20" class="text-[#7C5CFF]"></lucide-icon>
        </div>
        <p class="text-white/50 text-sm">No services found</p>
        <p class="text-white/25 text-xs mt-1">Try a different search or category</p>
      </div>
    }

    <!-- Services grid -->
    @if (!servicesLoading() && filteredServices().length > 0) {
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
  readonly Scissors = Scissors; readonly Wrench = Wrench; readonly Sparkles = Sparkles;
  readonly Dumbbell = Dumbbell; readonly Zap = Zap; readonly Car = Car;
  readonly Camera = Camera; readonly BookOpen = BookOpen; readonly Truck = Truck;
  readonly Home = Home; readonly Shield = Shield; readonly Coffee = Coffee;

  searchQuery = '';
  services = signal<ICollectionData<ServiceData>[]>([]);
  servicesLoading = signal(true);
  selectedCategory = signal('');
  bookNowOpen = signal(false);
  selectedService = signal<ICollectionData<ServiceData> | null>(null);

  filteredServices = computed(() => {
    let list = this.services();
    const cat = this.selectedCategory();
    if (cat) {
      // Filter by matching category (tag or description contains the category name)
      list = list.filter(s =>
        s.data.tags?.some(t => t.toLowerCase().includes(cat.toLowerCase())) ||
        s.data.description?.toLowerCase().includes(cat.toLowerCase()) ||
        s.data.title?.toLowerCase().includes(cat.toLowerCase())
      );
    }
    const q = this.searchQuery.toLowerCase().trim();
    if (q) list = list.filter(s =>
      s.data.title?.toLowerCase().includes(q) ||
      s.data.description?.toLowerCase().includes(q) ||
      s.data.tags?.some(t => t.toLowerCase().includes(q))
    );
    return list;
  });

  categories = [
    { name: 'Beauty & Salons',   icon: Scissors,  color: '#7C5CFF', bg: 'rgba(124,92,255,0.12)' },
    { name: 'Home Repairs',      icon: Wrench,    color: '#3B82F6', bg: 'rgba(59,130,246,0.12)'  },
    { name: 'Cleaning',          icon: Sparkles,  color: '#14F1C6', bg: 'rgba(20,241,198,0.12)'  },
    { name: 'Fitness',           icon: Dumbbell,  color: '#22C55E', bg: 'rgba(34,197,94,0.12)'   },
    { name: 'Automotive',        icon: Car,       color: '#F59E0B', bg: 'rgba(245,158,11,0.12)'  },
    { name: 'Electrical',        icon: Zap,       color: '#FBBF24', bg: 'rgba(251,191,36,0.12)'  },
    { name: 'Photography',       icon: Camera,    color: '#EC4899', bg: 'rgba(236,72,153,0.12)'  },
    { name: 'Tutoring',          icon: BookOpen,  color: '#8B5CF6', bg: 'rgba(139,92,246,0.12)'  },
    { name: 'Moving & Delivery', icon: Truck,     color: '#14F1C6', bg: 'rgba(20,241,198,0.12)'  },
    { name: 'Security',          icon: Shield,    color: '#3B82F6', bg: 'rgba(59,130,246,0.12)'  },
    { name: 'Landscaping',       icon: Home,      color: '#22C55E', bg: 'rgba(34,197,94,0.12)'   },
    { name: 'Catering',          icon: Coffee,    color: '#EF4444', bg: 'rgba(239,68,68,0.12)'   },
  ];

  ngOnInit() {
    this.collectionService.list<ServiceData>(CollectionNames.Services, {
      sortBy: 'sort_order',
      sortOrder: 'ASC',
    }).subscribe({
      next: (data) => {
        this.services.set(data.filter(s => s.data.is_active !== false));
        this.servicesLoading.set(false);
      },
      error: () => this.servicesLoading.set(false),
    });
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

  filterByCategory(name: string) {
    this.selectedCategory.set(this.selectedCategory() === name ? '' : name);
  }
}
