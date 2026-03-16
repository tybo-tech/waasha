import { Component, Input, Output, EventEmitter, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LucideAngularModule, X, ChevronLeft } from 'lucide-angular';
import { trigger, transition, style, animate } from '@angular/animations';

@Component({
  selector: 'app-drawer',
  standalone: true,
  imports: [CommonModule, LucideAngularModule],
  animations: [
    trigger('backdrop', [
      transition(':enter', [
        style({ opacity: 0 }),
        animate('200ms ease', style({ opacity: 1 })),
      ]),
      transition(':leave', [
        animate('180ms 60ms ease', style({ opacity: 0 })),
      ]),
    ]),
    trigger('panel', [
      transition(':enter', [
        style({ transform: 'translateX(100%)' }),
        animate('300ms cubic-bezier(0.4,0,0.2,1)', style({ transform: 'translateX(0)' })),
      ]),
      transition(':leave', [
        animate('240ms cubic-bezier(0.4,0,0.6,1)', style({ transform: 'translateX(100%)' })),
      ]),
    ]),
  ],
  template: `
    @if (open) {
      <!-- Backdrop -->
      <div @backdrop
           class="fixed inset-0 z-40 bg-black/60"
           (click)="close()">
      </div>

      <!-- Panel: full-screen on mobile, 520px right panel on lg+ -->
      <div @panel
           class="fixed inset-y-0 right-0 z-50 flex flex-col w-full lg:w-[520px] border-l border-white/8"
           style="background-color:#121821">

        <!-- Header -->
        <div class="relative flex items-center h-16 px-4 sm:px-5 border-b border-white/5 flex-shrink-0">

          <!-- Mobile: back-arrow left -->
          <button (click)="close()"
                  class="lg:hidden flex items-center gap-1 text-white/50 hover:text-white/80 transition-colors cursor-pointer">
            <lucide-icon [img]="ChevronLeft" [size]="20"></lucide-icon>
            <span class="text-sm font-medium">Back</span>
          </button>

          <!-- Mobile: centred title -->
          <span class="lg:hidden absolute inset-x-0 text-center text-white/80 font-semibold text-[15px] px-24 truncate pointer-events-none">
            {{ title }}
          </span>

          <!-- Desktop: left-aligned title -->
          <span class="hidden lg:block flex-1 text-white/80 font-semibold text-base">{{ title }}</span>

          <!-- Desktop: X button right -->
          <button (click)="close()"
                  class="hidden lg:flex p-2 rounded-xl text-white/30 hover:text-white/70 hover:bg-white/5 transition-colors cursor-pointer">
            <lucide-icon [img]="X" [size]="18"></lucide-icon>
          </button>

        </div>

        <!-- Scrollable body (projected content goes here) -->
        <div class="flex-1 overflow-y-auto">
          <ng-content></ng-content>
        </div>

      </div>
    }
  `,
})
export class DrawerComponent {
  @Input() open = false;
  @Input() title = '';
  @Output() closed = new EventEmitter<void>();

  readonly X = X;
  readonly ChevronLeft = ChevronLeft;

  /** Close on Escape key */
  @HostListener('document:keydown.escape')
  onEscape() {
    if (this.open) this.close();
  }

  close() {
    this.closed.emit();
  }
}
