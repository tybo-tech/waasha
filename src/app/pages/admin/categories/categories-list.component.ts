import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LucideAngularModule, Tag, Plus, Edit, Trash2 } from 'lucide-angular';
import { CollectionDataService } from '../../../../services/collection.data.service';
import { CollectionNames, ICollectionData } from '../../../../models/ICollection';
import { CategoryData } from '../../../../models/category.model';
import { DrawerComponent } from '../../../../shared/components/drawer/drawer.component';
import {
  CategoryFormComponent,
  CategoryFormValue,
  CATEGORY_ICON_MAP,
} from './category-form.component';

@Component({
  selector: 'app-categories-list',
  standalone: true,
  imports: [CommonModule, LucideAngularModule, DrawerComponent, CategoryFormComponent],
  template: `
    <!-- Header -->
    <div class="flex items-center justify-between mb-5">
      <h2 class="text-white/80 font-semibold">Service Categories</h2>
      <button (click)="openAdd()"
              class="flex items-center gap-2 px-4 py-2 rounded-xl bg-[#3B82F6] text-white text-xs font-semibold hover:bg-blue-500 transition-colors cursor-pointer">
        <lucide-icon [img]="Plus" [size]="13"></lucide-icon>
        Add Category
      </button>
    </div>

    <!-- Loading skeletons -->
    @if (loading) {
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        @for (_ of [1,2,3,4,5,6]; track $index) {
          <div class="rounded-2xl border border-white/5 h-[76px] animate-pulse" style="background-color:#121821"></div>
        }
      </div>
    }

    <!-- Empty state -->
    @else if (categories.length === 0) {
      <div class="flex flex-col items-center justify-center py-24 text-center">
        <div class="w-16 h-16 rounded-2xl mb-4 flex items-center justify-center" style="background:rgba(59,130,246,0.08)">
          <lucide-icon [img]="Tag" [size]="28" style="color:#3B82F6;opacity:0.4"></lucide-icon>
        </div>
        <p class="text-white/40 text-sm font-medium">No categories yet</p>
        <p class="text-white/20 text-xs mt-1 mb-5">Add your first service category to get started</p>
        <button (click)="openAdd()"
                class="flex items-center gap-2 px-4 py-2 rounded-xl bg-[#3B82F6] text-white text-xs font-semibold hover:bg-blue-500 transition-colors cursor-pointer">
          <lucide-icon [img]="Plus" [size]="13"></lucide-icon> Add Category
        </button>
      </div>
    }

    <!-- Grid of cards -->
    @else {
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        @for (cat of categories; track cat.id) {
          <div class="rounded-2xl border border-white/5 p-5 flex items-center gap-4 group hover:border-white/10 transition-colors"
               style="background-color:#121821">

            <!-- Icon / Image bubble -->
            <div class="w-12 h-12 rounded-xl flex-shrink-0 overflow-hidden"
                 [style.background]="hexToRgba(cat.data.color, 0.12)">
              @if (cat.data.image_url) {
                <img [src]="cat.data.image_url" class="w-full h-full object-cover" [alt]="cat.data.name">
              } @else {
                <div class="w-full h-full flex items-center justify-center">
                  <lucide-icon [img]="iconMap[cat.data.icon] || Tag" [size]="22"
                               [style.color]="cat.data.color"></lucide-icon>
                </div>
              }
            </div>

            <!-- Text -->
            <div class="flex-1 min-w-0">
              <div class="flex items-center gap-2">
                <p class="text-white/80 font-semibold text-sm truncate">{{ cat.data.name }}</p>
                @if (cat.parent_id) {
                  <span class="text-[10px] text-white/30 bg-white/5 px-1.5 py-0.5 rounded-full flex-shrink-0">sub</span>
                }
              </div>
              <p class="text-white/30 text-xs mt-0.5 truncate">{{ cat.data.description || '—' }}</p>
            </div>

            <!-- Actions (hover) -->
            <div class="flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
              <button (click)="openEdit(cat)"
                      class="p-1.5 rounded-lg text-white/30 hover:text-amber-400 hover:bg-amber-500/10 transition-colors cursor-pointer">
                <lucide-icon [img]="Edit" [size]="13"></lucide-icon>
              </button>
              <button (click)="remove(cat.id)"
                      class="p-1.5 rounded-lg text-white/30 hover:text-red-400 hover:bg-red-500/10 transition-colors cursor-pointer">
                <lucide-icon [img]="Trash2" [size]="13"></lucide-icon>
              </button>
            </div>

          </div>
        }
      </div>
    }

    <!-- Reusable drawer -->
    <app-drawer
      [open]="drawerOpen"
      [title]="editing ? 'Edit Category' : 'New Category'"
      (closed)="closeDrawer()">

      <app-category-form
        [categories]="categories"
        [editing]="editing"
        [saving]="saving"
        (save)="onSave($event)"
        (cancel)="closeDrawer()">
      </app-category-form>

    </app-drawer>
  `,
})
export class CategoriesListComponent implements OnInit {
  private service = inject(CollectionDataService<CategoryData>);

  categories: ICollectionData<CategoryData>[] = [];
  loading = false;
  drawerOpen = false;
  editing: ICollectionData<CategoryData> | null = null;
  saving = false;

  readonly Tag = Tag;
  readonly Plus = Plus;
  readonly Edit = Edit;
  readonly Trash2 = Trash2;
  readonly iconMap = CATEGORY_ICON_MAP;

  ngOnInit() {
    this.load();
  }

  load() {
    this.loading = true;
    this.service.getDataByCollectionId(CollectionNames.Categories).subscribe({
      next: data => { this.categories = data; this.loading = false; },
      error: () => { this.loading = false; },
    });
  }

  openAdd() {
    this.editing = null;
    this.drawerOpen = true;
  }

  openEdit(cat: ICollectionData<CategoryData>) {
    this.editing = cat;
    this.drawerOpen = true;
  }

  closeDrawer() {
    this.drawerOpen = false;
    this.editing = null;
  }

  hexToRgba(hex: string, alpha: number): string {
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    return `rgba(${r},${g},${b},${alpha})`;
  }

  onSave(value: CategoryFormValue) {
    this.saving = true;
    const payload: ICollectionData<CategoryData> = {
      id: this.editing?.id ?? 0,
      parent_id: value.parent_id,
      website_id: CollectionNames.WebsiteId,
      collection_id: CollectionNames.Categories,
      data: {
        name: value.name,
        slug: value.slug,
        icon: value.icon,
        image_url: value.image_url,
        description: value.description,
        color: value.color,
      },
    };
    const req$ = this.editing
      ? this.service.updateData(payload)
      : this.service.addData(payload);

    req$.subscribe({
      next: () => { this.saving = false; this.closeDrawer(); this.load(); },
      error: () => { this.saving = false; },
    });
  }

  remove(id: number) {
    if (!confirm('Delete this category?')) return;
    this.service.deleteData(id).subscribe(() => this.load());
  }
}
