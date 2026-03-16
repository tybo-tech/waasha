import { ToastService } from './../../shared/toast/toast.service';
import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';

import { FormInput } from '../../../models/FormInput';
import { CollectionDataService } from '../../../services/collection.data.service';
import { UserService } from '../../../services/user.service';
import { CollectionNames, ICollectionData } from '../../../models/ICollection';
import { ServiceCategoryPayload, ServicePayload } from '../../../models/schema';
import { DynamicFormComponent } from '../shared/dynamic-form/dynamic-form.component';
import { CollectionHeaderComponent } from './collection-header.compnent';

@Component({
  selector: 'app-services',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RouterModule,
    DynamicFormComponent,
    CollectionHeaderComponent,
  ],
  template: `
    <section
      class="min-h-screen bg-gradient-to-br from-yellow-50 to-white py-6 px-4"
    >
      <div class="max-w-6xl mx-auto">
        <!-- Header -->
        <app-collection-header
          [title]="'Services'"
          [subtitle]="'Manage all service offerings and pricing.'"
          [addLabel]="'Service'"
          [showBack]="true"
          (back)="goBack()"
          (refresh)="load()"
          (add)="openAddForm()"
        />

        <!-- Toolbar -->
        <div class="bg-white rounded-xl shadow-sm p-4 mb-4">
          <div
            class="flex flex-col md:flex-row md:items-center md:justify-between gap-3"
          >
            <div class="flex items-center gap-3">
              <input
                [(ngModel)]="search"
                type="text"
                placeholder="Search services…"
                class="w-full md:w-64 px-3 py-2 border rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-transparent outline-none"
              />
              <span class="text-sm text-gray-500 whitespace-nowrap"
                >Total: {{ services.length }}</span
              >
              <span *ngIf="search" class="text-sm text-gray-500 whitespace-nowrap"
                >• Showing: {{ filteredServices.length }}</span
              >
            </div>
            <!-- View Toggle -->
            <div class="flex items-center gap-2 bg-gray-100 rounded-lg p-1">
              <button
                (click)="viewMode = 'cards'"
                [class]="viewMode === 'cards' ? 'bg-white text-yellow-600 shadow-sm' : 'text-gray-500'"
                class="px-3 py-1 rounded-md text-sm font-medium transition-colors md:hidden"
              >
                <i class="fas fa-th mr-1"></i>Cards
              </button>
              <button
                (click)="viewMode = 'table'"
                [class]="viewMode === 'table' ? 'bg-white text-yellow-600 shadow-sm' : 'text-gray-500'"
                class="px-3 py-1 rounded-md text-sm font-medium transition-colors"
              >
                <i class="fas fa-list mr-1"></i>Table
              </button>
            </div>
          </div>
        </div>

        <!-- Loading -->
        <div
          *ngIf="isLoading"
          class="bg-white rounded-xl shadow-sm p-8 text-center text-gray-500"
        >
          <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-yellow-500 mx-auto mb-4"></div>
          Loading services…
        </div>

        <!-- Error -->
        <div
          *ngIf="error"
          class="bg-rose-50 border border-rose-200 text-rose-700 rounded-xl p-4 mb-4"
        >
          <div class="flex items-center">
            <i class="fas fa-exclamation-triangle mr-2"></i>
            {{ error }}
          </div>
        </div>

        <!-- Empty -->
        <div
          *ngIf="!isLoading && !error && filteredServices.length === 0"
          class="bg-white rounded-xl shadow-sm p-12 text-center"
        >
          <div class="text-4xl mb-4">🔧</div>
          <div class="text-gray-800 font-medium mb-2">No services found</div>
          <div class="text-gray-500 text-sm mb-4">
            {{ search ? 'Try a different search term' : 'No services have been created yet' }}
          </div>
          <button
            *ngIf="!search"
            (click)="openAddForm()"
            class="bg-yellow-600 hover:bg-yellow-700 text-white px-6 py-2 rounded-lg font-medium transition-colors"
          >
            Add First Service
          </button>
        </div>

        <!-- Mobile Card View -->
        <div
          *ngIf="!isLoading && !error && filteredServices.length > 0 && (viewMode === 'cards' || isMobile)"
          class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
        >
          <div
            *ngFor="let s of filteredServices; trackBy: trackById"
            class="bg-white rounded-xl shadow-sm border hover:shadow-md transition-shadow"
          >
            <div class="p-4">
              <!-- Service Header -->
              <div class="flex items-start justify-between mb-3">
                <div class="flex-1">
                  <h3 class="font-semibold text-gray-900 text-lg truncate">
                    {{ s.data.name || 'Unnamed Service' }}
                  </h3>
                  <p class="text-sm text-yellow-600 font-medium">
                    {{ s.data.categoryName || 'No Category' }}
                  </p>
                </div>
                <button
                  (click)="openEditForm(s)"
                  class="text-gray-400 hover:text-yellow-600 transition-colors p-1"
                  title="Edit Service"
                >
                  <i class="fas fa-edit"></i>
                </button>
              </div>

              <!-- Service Description -->
              <div class="mb-4">
                <p class="text-gray-600 text-sm line-clamp-3">
                  {{ s.data.description || 'No description provided' }}
                </p>
              </div>

              <!-- Service Price -->
              <div class="flex items-center justify-between">
                <div class="text-lg font-bold text-gray-900">
                  {{ s.data.priceDisplay || 'Quote on request' }}
                </div>
                <div class="flex items-center text-xs text-gray-500">
                  <i class="fas fa-clock mr-1"></i>
                  ID: {{ s.id }}
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Desktop Table View -->
        <div
          *ngIf="!isLoading && !error && filteredServices.length > 0 && viewMode === 'table' && !isMobile"
          class="bg-white rounded-xl shadow-sm overflow-hidden"
        >
          <div class="overflow-x-auto">
            <table class="min-w-full divide-y divide-gray-200">
              <thead class="bg-gray-50">
                <tr>
                  <th
                    class="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider"
                  >
                    Service
                  </th>
                  <th
                    class="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider"
                  >
                    Category
                  </th>
                  <th
                    class="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider"
                  >
                    Price
                  </th>
                  <th class="px-6 py-3 relative">
                    <span class="sr-only">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody class="bg-white divide-y divide-gray-100">
                <tr
                  *ngFor="let s of filteredServices; trackBy: trackById"
                  class="hover:bg-gray-50 transition-colors"
                >
                  <td class="px-6 py-4">
                    <div class="flex items-center">
                      <div>
                        <div class="font-medium text-gray-900">
                          {{ s.data.name || 'Unnamed Service' }}
                        </div>
                        <div class="text-sm text-gray-500 max-w-xs truncate">
                          {{ s.data.description || 'No description' }}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td class="px-6 py-4 text-sm text-gray-900">
                    <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                      {{ s.data.categoryName || 'No Category' }}
                    </span>
                  </td>
                  <td class="px-6 py-4 text-sm text-gray-900 font-medium">
                    {{ s.data.priceDisplay || 'Quote on request' }}
                  </td>
                  <td class="px-6 py-4 text-right text-sm font-medium">
                    <button
                      class="text-yellow-600 hover:text-yellow-900 font-medium transition-colors"
                      (click)="openEditForm(s)"
                    >
                      Edit
                    </button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <!-- Modal Overlay: Dynamic Form -->
      <div
        *ngIf="isFormOpen"
        class="fixed inset-0 z-50 overflow-y-auto"
        [class.block]="isFormOpen"
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
      >
        <!-- Background overlay -->
        <div
          class="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity"
          (click)="closeForm()"
        ></div>

        <!-- Modal container -->
        <div class="flex min-h-full items-center justify-center p-4 text-center sm:p-0">
          <div
            class="relative transform overflow-hidden rounded-2xl bg-white text-left shadow-xl transition-all sm:my-8 sm:w-full sm:max-w-lg"
            (click)="$event.stopPropagation()"
          >
            <!-- Close button -->
            <button
              type="button"
              class="absolute right-4 top-4 z-10 text-gray-400 hover:text-gray-600 transition-colors"
              (click)="closeForm()"
            >
              <span class="sr-only">Close</span>
              <i class="fas fa-times text-lg"></i>
            </button>

            <!-- Form content -->
            <div class="bg-white px-6 pb-6 pt-6">
              <app-dynamic-form
                itemCollectionId="services"
                [formTitle]="formMode === 'add' ? 'Add Service' : 'Edit Service'"
                [submitLabel]="formMode === 'add' ? 'Create Service' : 'Update Service'"
                [cancelLabel]="'Cancel'"
                [submitClass]="'w-full bg-yellow-600 hover:bg-yellow-700 text-white'"
                [inputs]="formInputs"
                [initialData]="initialData"
                (submitted)="onFormSubmit($event)"
                (cancelled)="closeForm()"
              ></app-dynamic-form>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Responsive CSS Styles -->
    <style>
      .line-clamp-3 {
        display: -webkit-box;
        -webkit-line-clamp: 3;
        -webkit-box-orient: vertical;
        overflow: hidden;
      }

      @media (max-width: 768px) {
        .table-container {
          display: none;
        }
      }

      /* Animation for modal */
      .modal-enter {
        animation: modalFadeIn 0.3s ease-out;
      }

      @keyframes modalFadeIn {
        from {
          opacity: 0;
          transform: scale(0.95);
        }
        to {
          opacity: 1;
          transform: scale(1);
        }
      }
    </style>
  `,
})
export class ServicesComponent implements OnInit, OnDestroy {
  services: ICollectionData<ServicePayload>[] = [];
  categories: ICollectionData<ServiceCategoryPayload>[] = [];

  isLoading = false;
  error = '';
  search = '';

  // View mode and mobile detection
  viewMode: 'cards' | 'table' = 'table';
  isMobile = false;
  private resizeListener?: () => void;

  isFormOpen = false;
  formMode: 'add' | 'edit' = 'add';
  item?: ICollectionData<ServicePayload>;
  initialData: Partial<ServicePayload> = {};

  formInputs: FormInput[] = [];

  constructor(
    private dataService: CollectionDataService<ServicePayload>,
    private categoryService: CollectionDataService<ServiceCategoryPayload>,
    private router: Router,
    private toastService: ToastService,
    private userService: UserService
  ) {
    // Detect mobile screen size
    this.checkScreenSize();
    // Listen for window resize
    if (typeof window !== 'undefined') {
      this.resizeListener = () => this.checkScreenSize();
      window.addEventListener('resize', this.resizeListener);
    }
  }

  ngOnInit(): void {
    // Security check: Ensure user has admin access
    this.checkAdminAccess();
    this.load();
  }

  ngOnDestroy(): void {
    // Clean up resize listener
    if (this.resizeListener && typeof window !== 'undefined') {
      window.removeEventListener('resize', this.resizeListener);
    }
  }

  /**
   * Check screen size and set mobile/desktop view mode
   */
  private checkScreenSize(): void {
    if (typeof window !== 'undefined') {
      this.isMobile = window.innerWidth < 768;
      // Automatically switch to cards view on mobile
      if (this.isMobile && this.viewMode === 'table') {
        this.viewMode = 'cards';
      }
    }
  }

  /**
   * Check if current user has admin access
   */
  private checkAdminAccess(): void {
    const currentUser = this.userService.getUser;

    // Check if user is logged in
    if (!currentUser || !currentUser.id) {
      this.toastService.error('Access Denied', {
        detail: 'Please log in to access admin features.'
      });
      this.router.navigate(['/login']);
      return;
    }

    // Check if user has admin-level role
    const adminRoles = ['admin', 'manager', 'staff', 'developer'];
    if (!adminRoles.includes(currentUser.role)) {
      this.toastService.error('Unauthorized Access', {
        detail: 'You do not have permission to access this admin feature.'
      });
      this.router.navigate(['/login']);
      return;
    }
  }

  load() {
    this.isLoading = true;
    this.error = '';

    this.categoryService
      .getDataByCollectionId(CollectionNames.ServiceCategories)
      .subscribe({
        next: (cats) => {
          this.categories = cats;
          this.formInputs = this.getFormInputs(); // rebuild inputs after categories are loaded
          this.dataService
            .getDataByCollectionId(CollectionNames.Services)
            .subscribe({
              next: (data) => {
                this.services = data || [];
              },
              error: (err) => (this.error = 'Failed to load services'),
              complete: () => (this.isLoading = false),
            });
        },
        error: () => {
          this.error = 'Failed to load service categories';
          this.isLoading = false;
        },
      });
  }

  get filteredServices() {
    const q = this.search.trim().toLowerCase();
    if (!q) return this.services;
    return this.services.filter((s) =>
      (s.data?.name || '').toLowerCase().includes(q)
    );
  }

  openAddForm() {
    this.formMode = 'add';
    this.item = undefined;
    this.initialData = {};
    this.isFormOpen = true;
  }

  openEditForm(s: ICollectionData<ServicePayload>) {
    this.formMode = 'edit';
    this.item = s;
    this.initialData = { ...(s.data || {}) };
    this.isFormOpen = true;
  }

  closeForm() {
    this.isFormOpen = false;
  }

  onFormSubmit(val: Partial<ServicePayload>) {
    const selectedCategoryId = val.categoryId ? parseInt(String(val.categoryId), 10) : 0;

    const payload: ICollectionData<ServicePayload> = {
      id: this.item?.id || 0,
      parent_id: selectedCategoryId, // Save category as parent_id for proper hierarchy
      collection_id: CollectionNames.Services,
      website_id: CollectionNames.WebsiteId,
      data: {
        ...(val || {}),
        categoryId: val.categoryId,
        categoryName: this.getCategoryName(val.categoryId),
      },
    };

    const obs =
      this.formMode === 'add'
        ? this.dataService.addData(payload)
        : this.dataService.updateData(payload);

    obs.subscribe({
      next: () => {
        this.toastService.success(
          this.formMode === 'add' ? 'Service created' : 'Service updated'
        );
        this.isFormOpen = false;
        this.load();
      },
      error: () => {
        this.toastService.error('Failed to save service');
      },
    });
  }

  getFormInputs(): FormInput[] {
    return [
      {
        key: 'name',
        label: 'Service Name',
        type: 'text',
        required: true,
        placeholder: 'e.g. Plumbing',
      },
      { key: 'description', label: 'Description', type: 'textarea' },
      {
        key: 'categoryId',
        label: 'Category',
        type: 'select',
        options: this.categories.map((c) => ({
          value: c.id.toString(),
          label: c.data?.name || 'Unnamed',
        })),
        required: true,
      },
      {
        key: 'priceDisplay',
        label: 'Price Display',
        type: 'text',
        placeholder: 'e.g. From R300/hour',
      },
      {
        key: 'iconUrl',
        label: 'Icon',
        type: 'image',
      },
    ];
  }

  getCategoryName(categoryId: any): string {
    const match = this.categories.find((c) => c.id === +categoryId);
    return match?.data?.name || '';
  }
  goBack() {
    this.router.navigate(['/admin']);
  }

  trackById = (_: number, s: ICollectionData<ServicePayload>) => s.id;
}
