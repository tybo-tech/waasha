import { Component, Input, Output, EventEmitter, OnChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LucideAngularModule, Calendar, User, CheckCircle2, Clock } from 'lucide-angular';
import { ICollectionData } from '../../../models/ICollection';
import { BookingData, BookingStatus } from '../../../models/booking.model';

export type BookingCardMode = 'customer' | 'provider' | 'admin';

@Component({
  selector: 'app-booking-card',
  standalone: true,
  host: { class: 'block' },
  imports: [CommonModule, LucideAngularModule],
  template: `
<div class="rounded-2xl border border-white/5 overflow-hidden hover:border-white/10 transition group cursor-pointer flex flex-col h-full"
     style="background-color:#121821"
     (click)="cardClicked.emit(booking)">

  <!-- Image area (3:2 landscape) -->
  <div class="relative overflow-hidden flex-shrink-0" style="aspect-ratio:3/2">
    @if (activeImg) {
      <img [src]="activeImg" [alt]="booking.data.service_title || 'Booking'"
           class="w-full h-full object-cover transition-opacity duration-200">
    } @else {
      <div class="w-full h-full flex items-center justify-center"
           style="background:linear-gradient(135deg,rgba(59,130,246,0.10),rgba(124,92,255,0.08))">
        <lucide-icon [img]="Calendar" [size]="28" class="text-white/10"></lucide-icon>
      </div>
    }

    <!-- Bottom fade for thumbnail strip -->
    @if (imgs.length > 1) {
      <div class="absolute inset-x-0 bottom-0 h-16 pointer-events-none"
           style="background:linear-gradient(transparent,rgba(18,24,33,0.90))"></div>
    }

    <!-- Thumbnail strip (only when multiple images) -->
    @if (imgs.length > 1) {
      <div class="absolute bottom-2 left-0 right-0 flex justify-center gap-1.5 px-3"
           (click)="$event.stopPropagation()">
        @for (img of imgs; track img; let i = $index) {
          <button (click)="setImage(img)"
                  class="w-9 h-9 rounded-lg overflow-hidden border-2 transition flex-shrink-0 cursor-pointer"
                  [ngClass]="activeImg === img
                    ? 'border-white/90 shadow-lg'
                    : 'border-white/20 opacity-55 hover:opacity-90'">
            <img [src]="img" class="w-full h-full object-cover" [alt]="'Image ' + (i + 1)">
          </button>
        }
      </div>
    }

    <!-- Status badge (top right, frosted glass) -->
    <span class="absolute top-2.5 right-2.5 flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full border"
          style="backdrop-filter:blur(8px)"
          [ngClass]="statusCfg[booking.data.status]?.cls">
      <span class="w-1.5 h-1.5 rounded-full flex-shrink-0"
            [ngClass]="statusCfg[booking.data.status]?.dot"></span>
      {{ statusCfg[booking.data.status]?.label }}
    </span>
  </div>

  <!-- Info strip -->
  <div class="p-3.5 flex flex-col gap-1.5 flex-1">

    <!-- Title + ID -->
    <div class="flex items-start justify-between gap-2">
      <p class="text-white/85 font-semibold text-sm leading-snug line-clamp-2">
        {{ booking.data.service_title ?? 'Booking' }}
      </p>
      <span class="text-white/20 text-[10px] font-mono flex-shrink-0 mt-0.5">#{{ booking.id }}</span>
    </div>

    <!-- Date & time -->
    <span class="flex items-center gap-1.5 text-white/35 text-[10px]">
      <lucide-icon [img]="Calendar" [size]="9"></lucide-icon>
      {{ booking.data.booking_date }} · {{ booking.data.booking_time }}
    </span>

    <!-- Person name (mode-dependent) -->
    @if (mode === 'customer' && booking.data.provider_name) {
      <span class="flex items-center gap-1.5 text-white/35 text-[10px]">
        <lucide-icon [img]="User" [size]="9"></lucide-icon>
        {{ booking.data.provider_name }}
      </span>
    }
    @if (mode === 'provider' && booking.data.customer_name) {
      <span class="flex items-center gap-1.5 text-white/35 text-[10px]">
        <lucide-icon [img]="User" [size]="9"></lucide-icon>
        {{ booking.data.customer_name }}
      </span>
    }
    @if (mode === 'admin') {
      <span class="flex items-center gap-1.5 text-white/35 text-[10px]">
        <lucide-icon [img]="User" [size]="9"></lucide-icon>
        {{ booking.data.customer_name ?? ('#' + booking.data.customer_id) }}
        @if (booking.data.provider_name) {
          <span class="text-white/15 mx-0.5">→</span>
          {{ booking.data.provider_name }}
        }
      </span>
    }

    <!-- Payment Status -->
    <span class="flex items-center gap-1.5 text-[10px] mt-0.5"
          [ngClass]="isPaid ? 'text-emerald-400' : 'text-amber-400'">
      <lucide-icon [img]="isPaid ? CheckCircle2 : Clock" [size]="9"></lucide-icon>
      {{ paymentLabel }}
    </span>

    <!-- Price + actions -->
    <div class="flex items-center justify-between mt-auto pt-2 border-t border-white/5">
      <p class="text-white/70 font-bold text-sm">R {{ booking.data.total_price | number:'1.0-0' }}</p>

      <!-- Customer: cancel if pending -->
      @if (mode === 'customer' && booking.data.status === 'pending') {
        <button (click)="$event.stopPropagation(); cancelled.emit(booking)"
                [disabled]="updating"
                class="px-2.5 py-1 rounded-lg text-red-400/70 text-[10px] border border-red-500/20 hover:bg-red-500/10 hover:text-red-400 transition cursor-pointer disabled:opacity-50">
          Cancel
        </button>
      }

      <!-- Provider quick actions -->
      @if (mode === 'provider') {
        <div class="flex items-center gap-1.5" (click)="$event.stopPropagation()">
          @if (booking.data.status === 'pending') {
            <button (click)="statusChanged.emit({ booking, status: 'accepted' })"
                    [disabled]="updating"
                    class="px-2.5 py-1 rounded-lg text-emerald-400 text-[10px] border border-emerald-500/25 bg-emerald-500/8 hover:bg-emerald-500/15 transition cursor-pointer disabled:opacity-50">
              Accept
            </button>
            <button (click)="statusChanged.emit({ booking, status: 'cancelled' })"
                    [disabled]="updating"
                    class="px-2.5 py-1 rounded-lg text-red-400/70 text-[10px] border border-red-500/20 hover:bg-red-500/10 hover:text-red-400 transition cursor-pointer disabled:opacity-50">
              Decline
            </button>
          }
          @if (booking.data.status === 'accepted') {
            <button (click)="statusChanged.emit({ booking, status: 'in_progress' })"
                    [disabled]="updating"
                    class="px-2.5 py-1 rounded-lg text-purple-400 text-[10px] border border-purple-500/25 bg-purple-500/8 hover:bg-purple-500/15 transition cursor-pointer disabled:opacity-50">
              Start
            </button>
          }
          @if (booking.data.status === 'in_progress') {
            <button (click)="statusChanged.emit({ booking, status: 'completed' })"
                    [disabled]="updating"
                    class="px-2.5 py-1 rounded-lg text-emerald-400 text-[10px] border border-emerald-500/25 bg-emerald-500/8 hover:bg-emerald-500/15 transition cursor-pointer disabled:opacity-50">
              Done
            </button>
          }
        </div>
      }
    </div>
  </div>

</div>
  `,
})
export class BookingCardComponent implements OnChanges {
  @Input({ required: true }) booking!: ICollectionData<BookingData>;
  @Input() mode: BookingCardMode = 'customer';
  /** External service image URL (looked up by parent) */
  @Input() imageUrl?: string;
  /** Extra image URLs for the gallery strip */
  @Input() imageUrls: string[] = [];
  @Input() updating = false;

  @Output() cardClicked = new EventEmitter<ICollectionData<BookingData>>();
  @Output() statusChanged = new EventEmitter<{ booking: ICollectionData<BookingData>; status: BookingStatus }>();
  @Output() cancelled = new EventEmitter<ICollectionData<BookingData>>();

  readonly Calendar = Calendar;
  readonly User = User;
  readonly CheckCircle2 = CheckCircle2;
  readonly Clock = Clock;

  readonly statusCfg: Record<string, { label: string; cls: string; dot: string }> = {
    pending:     { label: 'Pending',     cls: 'bg-amber-500/15 text-amber-400 border-amber-500/20',       dot: 'bg-amber-400'   },
    accepted:    { label: 'Accepted',    cls: 'bg-blue-500/15 text-blue-400 border-blue-500/20',           dot: 'bg-blue-400'    },
    in_progress: { label: 'In Progress', cls: 'bg-purple-500/15 text-purple-400 border-purple-500/20',     dot: 'bg-purple-400'  },
    completed:   { label: 'Completed',   cls: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/20',  dot: 'bg-emerald-400' },
    cancelled:   { label: 'Cancelled',   cls: 'bg-red-500/15 text-red-400 border-red-500/20',              dot: 'bg-red-400'     },
  };

  activeImg: string | null = null;

  get imgs(): string[] {
    const seen = new Set<string>();
    const result: string[] = [];
    const add = (u: string | null | undefined) => {
      if (u && !seen.has(u)) { seen.add(u); result.push(u); }
    };
    add(this.imageUrl);
    add(this.booking?.data.image_url);
    for (const u of this.imageUrls ?? []) add(u);
    for (const u of this.booking?.data.image_urls ?? []) add(u);
    return result;
  }

  get isPaid(): boolean {
    return !!this.booking?.data.payment_confirmed_at;
  }

  get paymentLabel(): string {
    if (this.isPaid) {
      const method = this.booking?.data.payment_method;
      if (method === 'payfast') return 'Paid (PayFast)';
      if (method === 'cash_on_delivery') return 'Cash on Delivery';
      if (method === 'card_on_delivery') return 'Card on Delivery';
      return 'Paid';
    }
    return 'Payment Pending';
  }

  ngOnChanges() {
    this.activeImg = this.imgs[0] ?? null;
  }

  setImage(url: string) {
    this.activeImg = url;
  }
}
