import { Component, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { switchMap, tap } from 'rxjs/operators';
import { forkJoin } from 'rxjs';
import {
  LucideAngularModule,
  ArrowLeft, Phone, Mail, MapPin, Shield, Clock,
  Briefcase, Star, Calendar, ToggleLeft, ToggleRight,
  CheckCircle, XCircle, AlertCircle, Loader,
} from 'lucide-angular';
import { UserService } from '../../../../services/user.service';
import { CollectionDataService } from '../../../../services/collection.data.service';
import { CollectionNames, ICollectionData } from '../../../../models/ICollection';
import { User } from '../../../../models/User';
import { ServiceData } from '../../../../models/service.model';
import { BookingData, BookingStatus } from '../../../../models/booking.model';

@Component({
  selector: 'app-provider-detail',
  standalone: true,
  imports: [CommonModule, RouterLink, LucideAngularModule],
  template: `
<div class="space-y-6">

  <!-- Back -->
  <a routerLink="/admin/providers"
     class="inline-flex items-center gap-2 text-white/40 hover:text-white/70 text-sm transition cursor-pointer">
    <lucide-icon [img]="ArrowLeft" [size]="15"></lucide-icon>
    Back to Providers
  </a>

  @if (loading()) {
    <div class="flex items-center justify-center py-24">
      <lucide-icon [img]="Loader" [size]="28" class="text-[#3B82F6] animate-spin"></lucide-icon>
    </div>
  } @else if (!provider()) {
    <div class="rounded-2xl border border-white/5 p-10 text-center" style="background-color:#121821">
      <p class="text-white/40">Provider not found.</p>
    </div>
  } @else {

    <!-- Provider header -->
    <div class="rounded-2xl border border-white/5 p-5 sm:p-6" style="background-color:#121821">
      <div class="flex flex-col sm:flex-row sm:items-start gap-5">

        <!-- Avatar -->
        <div class="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#7C5CFF] to-[#3B82F6] flex items-center justify-center text-xl font-bold text-white flex-shrink-0">
          {{ initials() }}
        </div>

        <!-- Info -->
        <div class="flex-1 min-w-0">
          <div class="flex flex-wrap items-center gap-2 mb-1">
            <h2 class="text-white font-bold text-xl" style="font-family:'Sora',sans-serif">{{ provider()!.name }}</h2>
            <span class="text-xs px-2.5 py-0.5 rounded-full border font-medium" [ngClass]="statusBadge()">
              {{ statusLabel() }}
            </span>
            @if (provider()!.is_verified) {
              <span class="flex items-center gap-1 text-xs text-[#14F1C6] bg-[#14F1C6]/10 px-2 py-0.5 rounded-full border border-[#14F1C6]/20">
                <lucide-icon [img]="Shield" [size]="11"></lucide-icon>
                Verified
              </span>
            }
          </div>
          <p class="text-white/40 text-sm mb-3">{{ provider()!.job_title || 'Service Provider' }}</p>
          <div class="flex flex-wrap gap-x-5 gap-y-1.5">
            @if (provider()!.email) {
              <span class="flex items-center gap-1.5 text-white/50 text-xs">
                <lucide-icon [img]="Mail" [size]="12"></lucide-icon>
                {{ provider()!.email }}
              </span>
            }
            @if (provider()!.phone) {
              <span class="flex items-center gap-1.5 text-white/50 text-xs">
                <lucide-icon [img]="Phone" [size]="12"></lucide-icon>
                {{ provider()!.phone }}
              </span>
            }
            @if (provider()!.city) {
              <span class="flex items-center gap-1.5 text-white/50 text-xs">
                <lucide-icon [img]="MapPin" [size]="12"></lucide-icon>
                {{ provider()!.city }}{{ provider()!.province ? ', ' + provider()!.province : '' }}
              </span>
            }
            @if (provider()!.created_at) {
              <span class="flex items-center gap-1.5 text-white/50 text-xs">
                <lucide-icon [img]="Clock" [size]="12"></lucide-icon>
                Joined {{ provider()!.created_at | date:'mediumDate' }}
              </span>
            }
          </div>
        </div>

        <!-- Action buttons -->
        <div class="flex items-center gap-2 flex-shrink-0">
          @if (provider()!.statusId === 3) {
            <button (click)="approveProvider()"
                    class="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-medium bg-emerald-500/15 text-emerald-400 hover:bg-emerald-500/25 border border-emerald-500/20 transition cursor-pointer">
              <lucide-icon [img]="CheckCircle" [size]="14"></lucide-icon>
              Approve
            </button>
            <button (click)="rejectProvider()"
                    class="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-medium bg-red-500/15 text-red-400 hover:bg-red-500/25 border border-red-500/20 transition cursor-pointer">
              <lucide-icon [img]="XCircle" [size]="14"></lucide-icon>
              Reject
            </button>
          } @else if (provider()!.statusId === 1) {
            <button (click)="deactivateProvider()"
                    class="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-medium bg-amber-500/15 text-amber-400 hover:bg-amber-500/25 border border-amber-500/20 transition cursor-pointer">
              <lucide-icon [img]="AlertCircle" [size]="14"></lucide-icon>
              Deactivate
            </button>
          } @else if (provider()!.statusId === 4) {
            <button (click)="reactivateProvider()"
                    class="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-medium bg-[#3B82F6]/15 text-blue-400 hover:bg-[#3B82F6]/25 border border-blue-500/20 transition cursor-pointer">
              <lucide-icon [img]="CheckCircle" [size]="14"></lucide-icon>
              Reactivate
            </button>
          }
        </div>

      </div>

      <!-- Stats row -->
      <div class="grid grid-cols-3 gap-3 mt-5 pt-5 border-t border-white/5">
        <div class="text-center">
          <p class="text-white font-bold text-2xl" style="font-family:'Sora',sans-serif">{{ services().length }}</p>
          <p class="text-white/40 text-xs mt-0.5">Services</p>
        </div>
        <div class="text-center border-x border-white/5">
          <p class="text-white font-bold text-2xl" style="font-family:'Sora',sans-serif">{{ bookings().length }}</p>
          <p class="text-white/40 text-xs mt-0.5">Bookings</p>
        </div>
        <div class="text-center">
          <p class="text-white font-bold text-2xl" style="font-family:'Sora',sans-serif">{{ completedCount() }}</p>
          <p class="text-white/40 text-xs mt-0.5">Completed</p>
        </div>
      </div>
    </div>

    <!-- Services -->
    <div class="rounded-2xl border border-white/5 overflow-hidden" style="background-color:#121821">
      <div class="flex items-center justify-between px-5 py-4 border-b border-white/5">
        <h3 class="text-white/80 font-semibold text-sm flex items-center gap-2">
          <lucide-icon [img]="Briefcase" [size]="15" class="text-[#3B82F6]"></lucide-icon>
          Services
        </h3>
        <span class="text-xs text-white/30 bg-white/5 px-2 py-0.5 rounded-full">{{ services().length }}</span>
      </div>

      @if (services().length === 0) {
        <p class="text-white/30 text-sm text-center py-10">No services yet.</p>
      } @else {
        <div class="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 p-4 sm:p-5">
          @for (svc of services(); track svc.id) {
            <div class="rounded-xl border border-white/5 p-4" style="background-color:#0B0F14">
              <div class="flex items-start justify-between mb-2">
                <h4 class="text-white/80 text-sm font-semibold leading-tight flex-1 pr-2">{{ svc.data.title }}</h4>
                <span class="flex-shrink-0 w-2 h-2 rounded-full mt-1.5" [ngClass]="svc.data.is_active ? 'bg-emerald-400' : 'bg-white/20'"></span>
              </div>
              <p class="text-white/40 text-xs mb-3 line-clamp-2">{{ svc.data.description }}</p>
              <div class="flex items-center justify-between">
                <div>
                  <p class="text-[#14F1C6] font-bold text-base">R {{ svc.data.price | number:'1.0-0' }}</p>
                  <p class="text-white/30 text-xs">{{ pricingLabel(svc.data.pricing_model) }}</p>
                </div>
                @if (svc.data.duration_minutes) {
                  <span class="flex items-center gap-1 text-white/30 text-xs">
                    <lucide-icon [img]="Clock" [size]="11"></lucide-icon>
                    {{ svc.data.duration_minutes }} min
                  </span>
                }
              </div>
            </div>
          }
        </div>
      }
    </div>

    <!-- Bookings -->
    <div class="rounded-2xl border border-white/5 overflow-hidden" style="background-color:#121821">
      <div class="flex items-center justify-between px-5 py-4 border-b border-white/5">
        <h3 class="text-white/80 font-semibold text-sm flex items-center gap-2">
          <lucide-icon [img]="Calendar" [size]="15" class="text-[#7C5CFF]"></lucide-icon>
          Bookings
        </h3>
        <span class="text-xs text-white/30 bg-white/5 px-2 py-0.5 rounded-full">{{ bookings().length }}</span>
      </div>

      @if (bookings().length === 0) {
        <p class="text-white/30 text-sm text-center py-10">No bookings yet.</p>
      } @else {
        <!-- Mobile cards -->
        <div class="sm:hidden divide-y divide-white/4">
          @for (b of bookings(); track b.id) {
            <div class="px-4 py-4">
              <div class="flex items-start justify-between mb-1">
                <p class="text-white/80 text-sm font-medium">{{ b.data.service_title || 'Service' }}</p>
                <span class="text-xs px-2 py-0.5 rounded-full border font-medium ml-2 flex-shrink-0"
                      [ngClass]="bookingStatusCls(b.data.status)">
                  {{ bookingStatusLabel(b.data.status) }}
                </span>
              </div>
              <p class="text-white/40 text-xs">{{ b.data.customer_name || 'Customer' }}</p>
              <div class="flex items-center justify-between mt-2">
                <p class="text-white/25 text-xs">{{ b.data.booking_date }} {{ b.data.booking_time }}</p>
                <p class="text-white/60 text-sm font-semibold">R {{ b.data.total_price | number:'1.0-0' }}</p>
              </div>
            </div>
          }
        </div>
        <!-- Desktop table -->
        <div class="hidden sm:block overflow-x-auto">
          <table class="w-full text-sm">
            <thead>
              <tr class="border-b border-white/5">
                <th class="text-left text-white/30 text-xs font-medium px-5 py-3">Service</th>
                <th class="text-left text-white/30 text-xs font-medium px-4 py-3">Customer</th>
                <th class="text-left text-white/30 text-xs font-medium px-4 py-3">Date</th>
                <th class="text-left text-white/30 text-xs font-medium px-4 py-3">Status</th>
                <th class="text-right text-white/30 text-xs font-medium px-5 py-3">Amount</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-white/4">
              @for (b of bookings(); track b.id) {
                <tr class="hover:bg-white/2 transition">
                  <td class="px-5 py-3.5 text-white/80 text-sm font-medium">{{ b.data.service_title || 'Service' }}</td>
                  <td class="px-4 py-3.5 text-white/60 text-sm">{{ b.data.customer_name || '—' }}</td>
                  <td class="px-4 py-3.5 text-white/40 text-xs">{{ b.data.booking_date }} {{ b.data.booking_time }}</td>
                  <td class="px-4 py-3.5">
                    <span class="text-xs px-2 py-0.5 rounded-full border font-medium" [ngClass]="bookingStatusCls(b.data.status)">
                      {{ bookingStatusLabel(b.data.status) }}
                    </span>
                  </td>
                  <td class="px-5 py-3.5 text-right text-white/70 font-semibold text-sm">R {{ b.data.total_price | number:'1.0-0' }}</td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      }
    </div>

  }
</div>
  `,
})
export class ProviderDetailComponent {
  readonly ArrowLeft = ArrowLeft;
  readonly Phone = Phone;
  readonly Mail = Mail;
  readonly MapPin = MapPin;
  readonly Shield = Shield;
  readonly Clock = Clock;
  readonly Briefcase = Briefcase;
  readonly Star = Star;
  readonly Calendar = Calendar;
  readonly ToggleLeft = ToggleLeft;
  readonly ToggleRight = ToggleRight;
  readonly CheckCircle = CheckCircle;
  readonly XCircle = XCircle;
  readonly AlertCircle = AlertCircle;
  readonly Loader = Loader;

  private route = inject(ActivatedRoute);
  private userService = inject(UserService);
  private collectionService = inject(CollectionDataService);

  loading = signal(true);
  provider = signal<User | null>(null);
  services = signal<ICollectionData<ServiceData>[]>([]);
  bookings = signal<ICollectionData<BookingData>[]>([]);

  initials = computed(() => {
    const name = this.provider()?.name ?? '';
    return name.split(' ').slice(0, 2).map(w => w[0] ?? '').join('').toUpperCase();
  });

  statusBadge = computed(() => {
    const sid = this.provider()?.statusId;
    if (sid === 1) return 'bg-emerald-500/15 text-emerald-400 border-emerald-500/20';
    if (sid === 3) return 'bg-amber-500/15 text-amber-400 border-amber-500/20';
    if (sid === 4) return 'bg-red-500/15 text-red-400 border-red-500/20';
    return 'bg-white/10 text-white/40 border-white/10';
  });

  statusLabel = computed(() => {
    const sid = this.provider()?.statusId;
    if (sid === 1) return 'Active';
    if (sid === 3) return 'Pending Review';
    if (sid === 4) return 'Blocked';
    return 'Inactive';
  });

  completedCount = computed(() =>
    this.bookings().filter(b => b.data.status === 'completed').length
  );

  constructor() {
    this.route.paramMap.subscribe(params => {
      const id = params.get('id');
      if (!id) return;
      this.loading.set(true);
      forkJoin({
        user: this.userService.getUserById(+id),
        services: this.collectionService.getChildren(+id, CollectionNames.Services),
        bookings: this.collectionService.find<BookingData>({
          collection_id: CollectionNames.Bookings,
          website_id: CollectionNames.WebsiteId,
          filters: [{ field: 'provider_id', operator: 'equals', value: +id, type: 'number' }],
          sortBy: 'id',
          sortOrder: 'DESC',
        }),
      }).subscribe({
        next: ({ user, services, bookings }) => {
          this.provider.set(user);
          this.services.set(services as ICollectionData<ServiceData>[]);
          this.bookings.set(bookings as ICollectionData<BookingData>[]);
          this.loading.set(false);
        },
        error: () => {
          this.loading.set(false);
        },
      });
    });
  }

  approveProvider() {
    const p = this.provider();
    if (!p) return;
    this.userService.updateStatus(p.id, 1, { is_verified: 1, verified_at: new Date().toISOString() })
      .subscribe(updated => this.provider.set(updated));
  }

  rejectProvider() {
    const p = this.provider();
    if (!p) return;
    this.userService.updateStatus(p.id, 4)
      .subscribe(updated => this.provider.set(updated));
  }

  deactivateProvider() {
    const p = this.provider();
    if (!p) return;
    this.userService.updateStatus(p.id, 4)
      .subscribe(updated => this.provider.set(updated));
  }

  reactivateProvider() {
    const p = this.provider();
    if (!p) return;
    this.userService.updateStatus(p.id, 1)
      .subscribe(updated => this.provider.set(updated));
  }

  pricingLabel(model: string): string {
    if (model === 'hourly') return 'per hour';
    if (model === 'starting_at') return 'starting at';
    return 'fixed price';
  }

  bookingStatusLabel(status: BookingStatus): string {
    const map: Record<BookingStatus, string> = {
      pending: 'Pending', accepted: 'Accepted', in_progress: 'In Progress',
      completed: 'Completed', cancelled: 'Cancelled',
    };
    return map[status] ?? status;
  }

  bookingStatusCls(status: BookingStatus): string {
    const map: Record<BookingStatus, string> = {
      pending:     'bg-amber-500/15 text-amber-400 border-amber-500/20',
      accepted:    'bg-[#3B82F6]/15 text-blue-400 border-blue-500/20',
      in_progress: 'bg-[#7C5CFF]/15 text-purple-400 border-purple-500/20',
      completed:   'bg-emerald-500/15 text-emerald-400 border-emerald-500/20',
      cancelled:   'bg-red-500/15 text-red-400 border-red-500/20',
    };
    return map[status] ?? 'bg-white/10 text-white/40 border-white/10';
  }
}
