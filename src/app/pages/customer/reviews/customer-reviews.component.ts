import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  LucideAngularModule,
  Star, MessageSquare,
} from 'lucide-angular';
import { CollectionDataService } from '../../../../services/collection.data.service';
import { UserService } from '../../../../services/user.service';
import { CollectionNames, ICollectionData } from '../../../../models/ICollection';

interface ReviewData {
  booking_id?: number;
  provider_id: number;
  customer_id: number;
  rating: number;
  comment: string;
  service_title?: string;
  provider_name?: string;
}

const AVATAR_GRADIENTS = [
  'from-[#7C5CFF] to-[#3B82F6]',
  'from-[#3B82F6] to-[#14F1C6]',
  'from-[#EC4899] to-[#7C5CFF]',
  'from-[#22C55E] to-[#14F1C6]',
  'from-[#F59E0B] to-[#EF4444]',
];

@Component({
  selector: 'app-customer-reviews',
  standalone: true,
  imports: [CommonModule, LucideAngularModule],
  template: `
    @if (loading()) {
      <div class="flex items-center justify-center py-16">
        <div class="w-6 h-6 border-2 border-[#7C5CFF]/30 border-t-[#7C5CFF] rounded-full animate-spin"></div>
      </div>
    } @else if (reviews().length === 0) {
      <div class="rounded-2xl border border-white/5 p-10 text-center" style="background-color:#121821">
        <div class="w-14 h-14 rounded-2xl bg-[#7C5CFF]/10 flex items-center justify-center mx-auto mb-4">
          <lucide-icon [img]="MessageSquare" [size]="24" class="text-[#7C5CFF]"></lucide-icon>
        </div>
        <p class="text-white/60 font-medium mb-1">No reviews yet</p>
        <p class="text-white/30 text-sm">After completing a booking, leave a review for your provider</p>
      </div>
    } @else {
      <div class="space-y-4">
        @for (r of reviews(); track r.id) {
          <div class="rounded-2xl border border-white/5 p-5" style="background-color:#121821">
            <div class="flex items-start gap-4">
              <div class="w-11 h-11 rounded-xl bg-gradient-to-br flex items-center justify-center text-sm font-bold text-white flex-shrink-0"
                   [ngClass]="avatarGradient(r.id)">
                {{ providerInitials(r.data.provider_name) }}
              </div>
              <div class="flex-1 min-w-0">
                <div class="flex items-center justify-between mb-1">
                  <div>
                    <p class="text-white/80 font-semibold text-sm">{{ r.data.provider_name || 'Provider #' + r.data.provider_id }}</p>
                    @if (r.data.service_title) {
                      <p class="text-white/30 text-xs">{{ r.data.service_title }}</p>
                    }
                  </div>
                  <p class="text-white/25 text-xs">{{ r.created_at | date:'d MMM' }}</p>
                </div>
                <div class="flex gap-0.5 my-2">
                  @for (i of [1,2,3,4,5]; track i) {
                    <lucide-icon [img]="Star" [size]="13" [ngClass]="i <= r.data.rating ? 'text-[#F59E0B]' : 'text-white/15'"></lucide-icon>
                  }
                </div>
                <p class="text-white/50 text-sm leading-relaxed">{{ r.data.comment }}</p>
              </div>
            </div>
          </div>
        }
      </div>
    }
  `,
})
export class CustomerReviewsComponent implements OnInit {
  private collectionService = inject(CollectionDataService);
  private userService = inject(UserService);

  readonly Star = Star;
  readonly MessageSquare = MessageSquare;

  loading = signal(true);
  reviews = signal<ICollectionData<ReviewData>[]>([]);

  ngOnInit() {
    const customerId = this.userService.getUser?.id;
    if (!customerId) { this.loading.set(false); return; }

    this.collectionService.list<ReviewData>(CollectionNames.Reviews, {
      ownerUserId: customerId,
      sortBy: 'id',
      sortOrder: 'DESC',
    }).subscribe({
      next: (data) => {
        this.reviews.set(data as ICollectionData<ReviewData>[]);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  providerInitials(name?: string): string {
    return (name || '?').split(' ').map(w => w[0]).slice(0, 2).join('').toUpperCase();
  }

  avatarGradient(id: number): string {
    return AVATAR_GRADIENTS[id % AVATAR_GRADIENTS.length];
  }
}
