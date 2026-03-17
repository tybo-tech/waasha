import { Component, inject, signal, computed, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  LucideAngularModule,
  Star, Scissors, Search, Plus, Clock, Eye, EyeOff,
} from 'lucide-angular';
import { CollectionDataService } from '../../../../services/collection.data.service';
import { CollectionNames, ICollectionData } from '../../../../models/ICollection';
import { ServiceData } from '../../../../models/service.model';
import { CategoryData } from '../../../../models/category.model';

@Component({
  selector: 'app-admin-services',
  standalone: true,
  imports: [CommonModule, LucideAngularModule],
  template: `
    <!-- Header -->
    <div class="flex items-center justify-between mb-6">
      <div>
        <h2 class="text-white/85 font-semibold text-lg">Services</h2>
        <p class="text-white/35 text-xs mt-0.5">Toggle the star to feature a service on the landing page</p>
      </div>
      <div class="flex items-center gap-2">
        <span class="text-white/30 text-xs">
          {{ featuredCount() }} featured · {{ services().length }} total
        </span>
      </div>
    </div>

    <!-- Loading -->
    @if (loading()) {
      <div class="space-y-3">
        @for (_ of [1,2,3,4,5]; track $index) {
          <div class="h-16 rounded-2xl bg-white/3 animate-pulse"></div>
        }
      </div>
    }

    <!-- Empty -->
    @else if (services().length === 0) {
      <div class="rounded-2xl border border-white/5 p-12 text-center" style="background-color:#121821">
        <div class="w-12 h-12 rounded-2xl bg-[#7C5CFF]/10 flex items-center justify-center mx-auto mb-3">
          <lucide-icon [img]="Scissors" [size]="22" class="text-[#7C5CFF]"></lucide-icon>
        </div>
        <p class="text-white/50 text-sm">No services found</p>
        <p class="text-white/25 text-xs mt-1">Providers add services from their dashboard</p>
      </div>
    }

    <!-- Table -->
    @else {
      <div class="rounded-2xl border border-white/5 overflow-hidden" style="background-color:#121821">
        <table class="w-full">
          <thead>
            <tr class="border-b border-white/5">
              <th class="px-4 py-3 text-left text-[10px] font-semibold text-white/30 tracking-wider uppercase w-10">Featured</th>
              <th class="px-4 py-3 text-left text-[10px] font-semibold text-white/30 tracking-wider uppercase">Service</th>
              <th class="px-4 py-3 text-left text-[10px] font-semibold text-white/30 tracking-wider uppercase hidden sm:table-cell">Category</th>
              <th class="px-4 py-3 text-left text-[10px] font-semibold text-white/30 tracking-wider uppercase hidden md:table-cell">Duration</th>
              <th class="px-4 py-3 text-right text-[10px] font-semibold text-white/30 tracking-wider uppercase">Price</th>
              <th class="px-4 py-3 text-center text-[10px] font-semibold text-white/30 tracking-wider uppercase hidden sm:table-cell">Status</th>
            </tr>
          </thead>
          <tbody>
            @for (svc of services(); track svc.id; let last = $last) {
              <tr class="hover:bg-white/2 transition" [class.border-b]="!last" [class.border-white/5]="!last">

                <!-- Featured toggle -->
                <td class="px-4 py-3.5">
                  <button (click)="toggleFeatured(svc)"
                          [disabled]="toggling().has(svc.id)"
                          class="p-1.5 rounded-lg transition cursor-pointer disabled:opacity-40"
                          [ngClass]="svc.is_featured
                            ? 'text-amber-400 bg-amber-400/10 hover:bg-amber-400/20'
                            : 'text-white/20 hover:text-white/50 hover:bg-white/5'"
                          [title]="svc.is_featured ? 'Remove from featured' : 'Mark as featured'">
                    <lucide-icon [img]="Star" [size]="15"
                                 [class.fill-amber-400]="svc.is_featured"></lucide-icon>
                  </button>
                </td>

                <!-- Service info -->
                <td class="px-4 py-3.5">
                  <div class="flex items-center gap-3">
                    <!-- Thumbnail -->
                    <div class="w-10 h-10 rounded-xl overflow-hidden flex-shrink-0 border border-white/5">
                      @if (svc.data.image_url) {
                        <img [src]="svc.data.image_url" [alt]="svc.data.title" class="w-full h-full object-cover">
                      } @else {
                        <div class="w-full h-full flex items-center justify-center"
                             style="background:linear-gradient(135deg,rgba(124,92,255,0.2),rgba(59,130,246,0.15))">
                          <lucide-icon [img]="Scissors" [size]="14" class="text-white/25"></lucide-icon>
                        </div>
                      }
                    </div>
                    <div class="min-w-0">
                      <p class="text-white/80 text-xs font-medium truncate max-w-[160px] sm:max-w-[220px]">{{ svc.data.title }}</p>
                      @if (svc.is_featured) {
                        <span class="text-[9px] font-semibold text-amber-400/80">★ Featured on landing</span>
                      }
                    </div>
                  </div>
                </td>

                <!-- Category -->
                <td class="px-4 py-3.5 hidden sm:table-cell">
                  <span class="text-white/40 text-xs">{{ categoryName(svc.data.category_id) }}</span>
                </td>

                <!-- Duration -->
                <td class="px-4 py-3.5 hidden md:table-cell">
                  <span class="flex items-center gap-1 text-white/35 text-xs">
                    <lucide-icon [img]="Clock" [size]="10"></lucide-icon>
                    {{ svc.data.duration_minutes }} min
                  </span>
                </td>

                <!-- Price -->
                <td class="px-4 py-3.5 text-right">
                  <span class="text-[#7C5CFF] font-semibold text-xs">R {{ svc.data.price | number:'1.0-0' }}</span>
                </td>

                <!-- Status -->
                <td class="px-4 py-3.5 text-center hidden sm:table-cell">
                  @if (svc.data.is_active) {
                    <span class="inline-flex items-center gap-1 text-[9px] font-semibold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded-full">
                      <lucide-icon [img]="Eye" [size]="8"></lucide-icon>
                      Active
                    </span>
                  } @else {
                    <span class="inline-flex items-center gap-1 text-[9px] font-semibold text-white/30 bg-white/5 border border-white/10 px-2 py-0.5 rounded-full">
                      <lucide-icon [img]="EyeOff" [size]="8"></lucide-icon>
                      Inactive
                    </span>
                  }
                </td>

              </tr>
            }
          </tbody>
        </table>
      </div>
    }
  `,
})
export class AdminServicesComponent implements OnInit {
  private collectionService = inject(CollectionDataService);

  readonly Star = Star;
  readonly Scissors = Scissors;
  readonly Search = Search;
  readonly Plus = Plus;
  readonly Clock = Clock;
  readonly Eye = Eye;
  readonly EyeOff = EyeOff;

  loading = signal(true);
  services = signal<ICollectionData<ServiceData>[]>([]);
  categories = signal<ICollectionData<CategoryData>[]>([]);
  toggling = signal<Set<number>>(new Set());

  featuredCount = computed(() => this.services().filter(s => s.is_featured).length);

  ngOnInit() {
    let done = 0;
    const check = () => { if (++done === 2) this.loading.set(false); };

    this.collectionService.list<ServiceData>(CollectionNames.Services, {
      sortBy: 'sort_order', sortOrder: 'ASC',
    }).subscribe({ next: (data) => { this.services.set(data); check(); }, error: check });

    this.collectionService.getDataByCollectionId(CollectionNames.Categories).subscribe({
      next: (data) => { this.categories.set(data as ICollectionData<CategoryData>[]); check(); },
      error: check,
    });
  }

  categoryName(id: number): string {
    return this.categories().find(c => c.id === id)?.data.name ?? '—';
  }

  toggleFeatured(svc: ICollectionData<ServiceData>) {
    const newFeatured = !svc.is_featured;

    // Optimistic update
    this.services.update(list =>
      list.map(s => s.id === svc.id ? { ...s, is_featured: newFeatured } : s)
    );

    this.toggling.update(set => { const s = new Set(set); s.add(svc.id); return s; });

    this.collectionService.save({ ...svc, is_featured: newFeatured }).subscribe({
      next: (saved) => {
        this.services.update(list => list.map(s => s.id === saved.id ? saved : s));
      },
      error: () => {
        // Rollback
        this.services.update(list =>
          list.map(s => s.id === svc.id ? { ...s, is_featured: svc.is_featured } : s)
        );
      },
      complete: () => {
        this.toggling.update(set => { const s = new Set(set); s.delete(svc.id); return s; });
      },
    });
  }
}
