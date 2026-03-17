import { Component, inject, signal, computed, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  LucideAngularModule,
  Plus, Edit, Trash2, Eye, EyeOff, Briefcase, Clock, DollarSign,
  ToggleLeft, ToggleRight, Tag, Search,
} from 'lucide-angular';
import { CollectionDataService } from '../../../../services/collection.data.service';
import { CollectionNames, ICollectionData } from '../../../../models/ICollection';
import { ServiceData } from '../../../../models/service.model';
import { UserService } from '../../../../services/user.service';
import { DrawerComponent } from '../../../../shared/components/drawer/drawer.component';
import { ServiceFormComponent, ServiceFormValue } from './service-form.component';

@Component({
  selector: 'app-provider-services',
  standalone: true,
  imports: [CommonModule, LucideAngularModule, DrawerComponent, ServiceFormComponent],
  template: `
<!-- Drawer: create / edit -->
<app-drawer [open]="drawerOpen" [title]="editItem ? 'Edit Service' : 'Add New Service'" (closed)="closeDrawer()">
  <app-service-form
    [editItem]="editItem"
    [saving]="saving()"
    (submitted)="onFormSubmit($event)"
    (cancelled)="closeDrawer()">
  </app-service-form>
</app-drawer>

<div class="space-y-4">

  <!-- Header + Actions -->
  <div class="flex flex-col sm:flex-row sm:items-center gap-3">
    <div class="flex-1 min-w-0">
      <h2 class="text-white/80 font-semibold">My Services</h2>
      <p class="text-white/30 text-xs mt-0.5">{{ services().length }} service{{ services().length === 1 ? '' : 's' }} listed</p>
    </div>
    <button (click)="openCreate()"
            class="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#14F1C6]/15 border border-[#14F1C6]/25 text-[#14F1C6] text-sm font-semibold hover:bg-[#14F1C6]/25 transition cursor-pointer self-start sm:self-auto">
      <lucide-icon [img]="Plus" [size]="15"></lucide-icon>
      Add Service
    </button>
  </div>

  <!-- Save error -->
  @if (saveError()) {
    <p class="text-red-400 text-sm bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-3">{{ saveError() }}</p>
  }

  <!-- Loading -->
  @if (loading()) {
    <div class="flex items-center justify-center py-20">
      <div class="w-6 h-6 border-2 border-[#14F1C6]/30 border-t-[#14F1C6] rounded-full animate-spin"></div>
    </div>
  }

  <!-- Empty state -->
  @if (!loading() && services().length === 0) {
    <div class="rounded-2xl border border-white/5 p-10 text-center" style="background-color:#121821">
      <div class="w-14 h-14 rounded-2xl bg-[#14F1C6]/10 flex items-center justify-center mx-auto mb-4">
        <lucide-icon [img]="Briefcase" [size]="24" class="text-[#14F1C6]"></lucide-icon>
      </div>
      <p class="text-white/60 font-medium mb-1">No services yet</p>
      <p class="text-white/30 text-sm mb-5">Add your first service to start receiving bookings</p>
      <button (click)="openCreate()"
              class="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#14F1C6]/15 border border-[#14F1C6]/25 text-[#14F1C6] text-sm font-semibold hover:bg-[#14F1C6]/25 transition cursor-pointer">
        <lucide-icon [img]="Plus" [size]="15"></lucide-icon>
        Add Your First Service
      </button>
    </div>
  }

  <!-- Service cards grid -->
  @if (!loading() && services().length > 0) {
    <div class="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">
      @for (svc of services(); track svc.id) {
        <div class="rounded-2xl border border-white/5 overflow-hidden flex flex-col" style="background-color:#121821">

          <!-- Card header image or colour bar -->
          @if (svc.data.image_url) {
            <div class="h-28 overflow-hidden">
              <img [src]="svc.data.image_url" class="w-full h-full object-cover" [alt]="svc.data.title">
            </div>
            <div class="h-0.5" [ngClass]="svc.data.is_active ? 'bg-[#14F1C6]/50' : 'bg-white/10'"></div>
          } @else {
            <div class="h-1" [ngClass]="svc.data.is_active ? 'bg-[#14F1C6]/50' : 'bg-white/10'"></div>
          }

          <div class="p-4 flex flex-col gap-3 flex-1">
            <!-- Title + status dot -->
            <div class="flex items-start justify-between gap-2">
              <h3 class="text-white/85 font-semibold text-sm leading-snug flex-1">{{ svc.data.title }}</h3>
              <span class="flex-shrink-0 w-2 h-2 rounded-full mt-1.5"
                    [ngClass]="svc.data.is_active ? 'bg-[#14F1C6]' : 'bg-white/20'"></span>
            </div>

            <!-- Description -->
            <p class="text-white/40 text-xs leading-relaxed line-clamp-2 flex-1">{{ svc.data.description }}</p>

            <!-- Category badge -->
            @if (categoryName(svc.data.category_id)) {
              <span class="inline-flex items-center gap-1 self-start text-[10px] text-white/40 bg-white/5 border border-white/8 px-2 py-0.5 rounded-full">
                <lucide-icon [img]="Tag" [size]="9"></lucide-icon>
                {{ categoryName(svc.data.category_id) }}
              </span>
            }

            <!-- Price + duration row -->
            <div class="flex items-center justify-between border-t border-white/5 pt-3 mt-auto">
              <div>
                <p class="text-[#14F1C6] font-bold text-base">R {{ svc.data.price | number:'1.0-0' }}</p>
                <p class="text-white/25 text-[10px]">{{ pricingLabel(svc.data.pricing_model) }}</p>
              </div>
              @if (svc.data.duration_minutes) {
                <span class="flex items-center gap-1 text-white/30 text-xs">
                  <lucide-icon [img]="Clock" [size]="12"></lucide-icon>
                  {{ svc.data.duration_minutes }} min
                </span>
              }
            </div>

            <!-- Tags -->
            @if (svc.data.tags?.length) {
              <div class="flex flex-wrap gap-1">
                @for (tag of svc.data.tags!.slice(0,4); track tag) {
                  <span class="text-[10px] text-white/30 bg-white/5 px-2 py-0.5 rounded-full">#{{ tag }}</span>
                }
              </div>
            }

            <!-- Action row -->
            <div class="flex items-center gap-1.5 pt-1">
              <button (click)="toggleActive(svc)"
                      class="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs border transition cursor-pointer"
                      [ngClass]="svc.data.is_active
                        ? 'text-amber-400 bg-amber-500/8 border-amber-500/20 hover:bg-amber-500/15'
                        : 'text-emerald-400 bg-emerald-500/8 border-emerald-500/20 hover:bg-emerald-500/15'"
                      [title]="svc.data.is_active ? 'Deactivate' : 'Activate'">
                <lucide-icon [img]="svc.data.is_active ? EyeOff : Eye" [size]="12"></lucide-icon>
                {{ svc.data.is_active ? 'Deactivate' : 'Activate' }}
              </button>
              <button (click)="openEdit(svc)"
                      class="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs border border-white/8 text-white/40 hover:text-white/70 hover:bg-white/5 transition cursor-pointer ml-auto">
                <lucide-icon [img]="Edit" [size]="12"></lucide-icon>
                Edit
              </button>
              <button (click)="deleteService(svc)"
                      class="p-1.5 rounded-lg text-white/25 hover:text-red-400 hover:bg-red-500/8 border border-transparent hover:border-red-500/20 transition cursor-pointer">
                <lucide-icon [img]="Trash2" [size]="13"></lucide-icon>
              </button>
            </div>
          </div>

        </div>
      }
    </div>
  }

</div>
  `,
})
export class ProviderServicesComponent implements OnInit {
  private collectionService = inject(CollectionDataService);
  private userService = inject(UserService);

  readonly Plus = Plus;
  readonly Edit = Edit;
  readonly Trash2 = Trash2;
  readonly Eye = Eye;
  readonly EyeOff = EyeOff;
  readonly Briefcase = Briefcase;
  readonly Clock = Clock;
  readonly DollarSign = DollarSign;
  readonly Tag = Tag;

  loading = signal(true);
  saving = signal(false);
  saveError = signal('');
  services = signal<ICollectionData<ServiceData>[]>([]);
  drawerOpen = false;
  editItem: ICollectionData<ServiceData> | null = null;

  private categoryMap = new Map<number, string>();

  ngOnInit() {
    this.loadServices();
    // Also load categories for display
    this.collectionService.getDataByCollectionId(CollectionNames.Categories).subscribe(cats => {
      this.categoryMap.clear();
      cats.forEach(c => this.categoryMap.set(c.id, c.data.name));
    });
  }

  loadServices() {
    const providerId = this.userService.getUser?.id;
    if (!providerId) { this.loading.set(false); return; }
    this.loading.set(true);
    this.collectionService.getChildren(providerId, CollectionNames.Services).subscribe({
      next: (svcs) => {
        this.services.set(svcs as ICollectionData<ServiceData>[]);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  openCreate() {
    this.editItem = null;
    this.drawerOpen = true;
  }

  openEdit(svc: ICollectionData<ServiceData>) {
    this.editItem = svc;
    this.drawerOpen = true;
  }

  closeDrawer() {
    this.drawerOpen = false;
    this.editItem = null;
    this.saveError.set('');
  }

  onFormSubmit(value: ServiceFormValue) {
    const providerId = this.userService.getUser?.id;
    if (!providerId) return;

    const data: ServiceData = {
      title: value.title.trim(),
      description: value.description.trim(),
      image_url: value.image_url || undefined,
      price: value.price!,
      pricing_model: value.pricing_model,
      duration_minutes: value.duration_minutes!,
      category_id: value.category_id!,
      service_radius_km: value.service_radius_km ?? undefined,
      tags: value.tags_raw ? value.tags_raw.split(',').map(t => t.trim()).filter(Boolean) : [],
      is_active: value.is_active,
    };

    this.saving.set(true);
    this.saveError.set('');

    if (this.editItem) {
      // Update
      const updated: ICollectionData<ServiceData> = {
        ...this.editItem,
        data,
      };
      this.collectionService.updateData(updated).subscribe({
        next: (saved) => {
          this.services.update(list =>
            list.map(s => s.id === saved.id ? saved as ICollectionData<ServiceData> : s)
          );
          this.saving.set(false);
          this.closeDrawer();
        },
        error: () => { this.saveError.set('Failed to save. Please try again.'); this.saving.set(false); },
      });
    } else {
      // Create
      const payload: ICollectionData<ServiceData> = {
        id: 0,
        parent_id: providerId,
        website_id: CollectionNames.WebsiteId,
        collection_id: CollectionNames.Services,
        data,
      };
      this.collectionService.addData(payload).subscribe({
        next: (saved) => {
          this.services.update(list => [saved as ICollectionData<ServiceData>, ...list]);
          this.saving.set(false);
          this.closeDrawer();
        },
        error: () => { this.saveError.set('Failed to save. Please try again.'); this.saving.set(false); },
      });
    }
  }

  toggleActive(svc: ICollectionData<ServiceData>) {
    const updated: ICollectionData<ServiceData> = {
      ...svc,
      data: { ...svc.data, is_active: !svc.data.is_active },
    };
    this.collectionService.updateData(updated).subscribe({
      next: (saved) => {
        this.services.update(list =>
          list.map(s => s.id === saved.id ? saved as ICollectionData<ServiceData> : s)
        );
      },
    });
  }

  deleteService(svc: ICollectionData<ServiceData>) {
    if (!confirm(`Delete "${svc.data.title}"?`)) return;
    this.collectionService.deleteData(svc.id).subscribe({
      next: () => this.services.update(list => list.filter(s => s.id !== svc.id)),
    });
  }

  categoryName(id: number | null | undefined): string {
    if (!id) return '';
    return this.categoryMap.get(id) ?? '';
  }

  pricingLabel(model: string): string {
    if (model === 'hourly') return 'per hour';
    if (model === 'starting_at') return 'starting at';
    return 'fixed price';
  }
}
