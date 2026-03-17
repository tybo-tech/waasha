import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  LucideAngularModule,
  Clock, Tag, Eye, EyeOff, Edit, Trash2, Scissors, Star,
} from 'lucide-angular';
import { ICollectionData } from '../../../models/ICollection';
import { ServiceData } from '../../../models/service.model';

export type ServiceCardMode = 'customer' | 'provider' | 'admin';

@Component({
  selector: 'app-service-card',
  standalone: true,
  host: { class: 'block' },
  imports: [CommonModule, LucideAngularModule],
  template: `
<div class="rounded-2xl border border-white/5 overflow-hidden hover:border-white/10 transition group cursor-pointer flex flex-col h-full"
     style="background-color:#121821">

  <!-- Portrait image area (~3:2.8, reduced height) -->
  <div class="relative overflow-hidden flex-shrink-0" style="aspect-ratio:3/2.8">
    @if (service.data.image_url) {
      <img [src]="service.data.image_url" [alt]="service.data.title"
           class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300">
    } @else {
      <div class="w-full h-full flex items-center justify-center"
           style="background:linear-gradient(135deg,rgba(124,92,255,0.15),rgba(59,130,246,0.10))">
        <lucide-icon [img]="Scissors" [size]="36" class="text-white/10"></lucide-icon>
      </div>
    }

    <!-- bottom fade -->
    <div class="absolute inset-x-0 bottom-0 h-10 pointer-events-none"
         style="background:linear-gradient(transparent,rgba(18,24,33,0.75))"></div>

    <!-- tag / first-tag badge (top left) -->
    @if (service.data.tags?.length) {
      <span class="absolute top-2.5 left-2.5 text-[10px] font-semibold px-2 py-0.5 rounded-full pointer-events-none"
            style="background:rgba(0,0,0,0.52);backdrop-filter:blur(6px);color:rgba(255,255,255,0.80)">
        {{ service.data.tags![0] }}
      </span>
    }

    <!-- active/inactive dot for provider & admin -->
    @if (mode !== 'customer') {
      <span class="absolute top-2.5 right-2.5 w-2 h-2 rounded-full border border-black/30 pointer-events-none"
            [ngClass]="service.data.is_active ? 'bg-[#14F1C6]' : 'bg-white/20'"></span>
    }

    <!-- Featured badge (all modes) -->
    @if (service.is_featured) {
      <span class="absolute top-2.5 right-2.5 flex items-center gap-0.5 bg-amber-400/90 text-black text-[9px] font-bold px-1.5 py-0.5 rounded-full pointer-events-none"
            [class.right-7]="mode !== 'customer'">
        <lucide-icon [img]="Star" [size]="8" class="fill-black"></lucide-icon>
        Featured
      </span>
    }
  </div>

  <!-- Info strip -->
  <div class="p-3 flex flex-col gap-1.5 flex-1">
    <p class="text-white/85 font-semibold text-xs leading-snug line-clamp-2">{{ service.data.title }}</p>

    @if (categoryName) {
      <span class="inline-flex items-center gap-1 self-start text-[9px] text-white/35 bg-white/5 border border-white/8 px-1.5 py-0.5 rounded-full">
        <lucide-icon [img]="Tag" [size]="8"></lucide-icon>
        {{ categoryName }}
      </span>
    }

    <span class="flex items-center gap-1 text-white/35 text-[10px]">
      <lucide-icon [img]="Clock" [size]="9"></lucide-icon>
      {{ service.data.duration_minutes }} min
      @if (service.data.pricing_model === 'hourly') {
        <span class="text-white/20 ml-0.5">/hr</span>
      }
    </span>

    <!-- Price + action row -->
    <div class="flex items-center justify-between mt-auto pt-2 border-t border-white/5">
      <p class="text-[#7C5CFF] font-bold text-sm leading-none">
        {{ service.data.pricing_model === 'starting_at' ? 'From ' : '' }}R {{ service.data.price | number:'1.0-0' }}
      </p>

      <!-- Customer: Book button -->
      @if (mode === 'customer') {
        <button (click)="$event.stopPropagation(); bookClicked.emit(service)"
                class="px-2.5 py-1.5 rounded-lg text-white text-[10px] font-semibold cursor-pointer transition"
                style="background:linear-gradient(135deg,#7C5CFF,#3B82F6)">
          Book
        </button>
      }

      <!-- Provider: icon actions -->
      @if (mode === 'provider') {
        <div class="flex items-center gap-0.5" (click)="$event.stopPropagation()">
          <button (click)="toggleActiveClicked.emit(service)"
                  [title]="service.data.is_active ? 'Deactivate' : 'Activate'"
                  class="p-1.5 rounded-lg transition cursor-pointer"
                  [ngClass]="service.data.is_active
                    ? 'text-amber-400/60 hover:text-amber-400 hover:bg-amber-500/10'
                    : 'text-emerald-400/60 hover:text-emerald-400 hover:bg-emerald-500/10'">
            <lucide-icon [img]="service.data.is_active ? EyeOff : Eye" [size]="12"></lucide-icon>
          </button>
          <button (click)="editClicked.emit(service)"
                  class="p-1.5 rounded-lg text-white/25 hover:text-white/70 hover:bg-white/5 transition cursor-pointer">
            <lucide-icon [img]="Edit" [size]="12"></lucide-icon>
          </button>
          <button (click)="deleteClicked.emit(service)"
                  class="p-1.5 rounded-lg text-white/20 hover:text-red-400 hover:bg-red-500/8 transition cursor-pointer">
            <lucide-icon [img]="Trash2" [size]="12"></lucide-icon>
          </button>
        </div>
      }

      <!-- Admin: edit icon only -->
      @if (mode === 'admin') {
        <button (click)="$event.stopPropagation(); editClicked.emit(service)"
                class="p-1.5 rounded-lg text-white/25 hover:text-white/70 hover:bg-white/5 transition cursor-pointer">
          <lucide-icon [img]="Edit" [size]="12"></lucide-icon>
        </button>
      }
    </div>
  </div>

</div>
  `,
})
export class ServiceCardComponent {
  @Input({ required: true }) service!: ICollectionData<ServiceData>;
  @Input() mode: ServiceCardMode = 'customer';
  @Input() categoryName?: string;

  @Output() bookClicked = new EventEmitter<ICollectionData<ServiceData>>();
  @Output() editClicked = new EventEmitter<ICollectionData<ServiceData>>();
  @Output() deleteClicked = new EventEmitter<ICollectionData<ServiceData>>();
  @Output() toggleActiveClicked = new EventEmitter<ICollectionData<ServiceData>>();

  readonly Clock = Clock;
  readonly Tag = Tag;
  readonly Eye = Eye;
  readonly EyeOff = EyeOff;
  readonly Edit = Edit;
  readonly Trash2 = Trash2;
  readonly Scissors = Scissors;
  readonly Star = Star;
}
