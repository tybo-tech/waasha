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
import { ServiceCardComponent } from '../../../../shared/components/service-card/service-card.component';

@Component({
  selector: 'app-provider-services',
  standalone: true,
  imports: [CommonModule, LucideAngularModule, DrawerComponent, ServiceFormComponent, ServiceCardComponent],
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
      <h2 class="text-[#173634] font-semibold">My Services</h2>
      <p class="text-[#849390] text-xs mt-0.5">{{ services().length }} service{{ services().length === 1 ? '' : 's' }} listed</p>
    </div>
    <button (click)="openCreate()"
            class="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#c9980a]/15 border border-[#c9980a]/35 text-[#0e7975] text-sm font-semibold hover:bg-[#c9980a]/25 transition cursor-pointer self-start sm:self-auto">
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
    <div class="rounded-2xl border border-[#eadfca] p-10 text-center" style="background-color:#ffffff">
      <div class="w-14 h-14 rounded-2xl bg-[#0e7975]/10 flex items-center justify-center mx-auto mb-4">
        <lucide-icon [img]="Briefcase" [size]="24" class="text-[#0e7975]"></lucide-icon>
      </div>
      <p class="text-[#526664] font-medium mb-1">No services yet</p>
      <p class="text-[#849390] text-sm mb-5">Add your first service to start receiving bookings</p>
      <button (click)="openCreate()"
              class="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#c9980a]/15 border border-[#c9980a]/35 text-[#0e7975] text-sm font-semibold hover:bg-[#c9980a]/25 transition cursor-pointer">
        <lucide-icon [img]="Plus" [size]="15"></lucide-icon>
        Add Your First Service
      </button>
    </div>
  }

  <!-- Service cards grid -->
  @if (!loading() && services().length > 0) {
    <div class="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-3">
      @for (svc of services(); track svc.id) {
        <app-service-card
          [service]="svc"
          mode="provider"
          [categoryName]="categoryName(svc.data.category_id)"
          (editClicked)="openEdit($event)"
          (deleteClicked)="deleteService($event)"
          (toggleActiveClicked)="toggleActive($event)">
        </app-service-card>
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
