import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LucideAngularModule, ChevronDown } from 'lucide-angular';
import {
  ORDER_STATUSES,
  ORDER_STATUS_CONFIG,
  OrderStatus,
} from '../../../models/order.model';

/**
 * Reusable order-status dropdown.
 *
 * Usage:
 *   <!-- two-way binding with a plain string -->
 *   <app-order-status-select [value]="myStr" (valueChange)="myStr = $event" />
 *
 *   <!-- two-way binding with a signal -->
 *   <app-order-status-select [value]="sig()" (valueChange)="sig.set($event)" />
 *
 *   <!-- filter context — prepends "All Statuses" option -->
 *   <app-order-status-select [includeAll]="true" [value]="..." (valueChange)="..." />
 */
@Component({
  selector: 'app-order-status-select',
  standalone: true,
  imports: [CommonModule, LucideAngularModule],
  template: `
    <div class="relative inline-block">
      <select
        [value]="value"
        (change)="onSelect($event)"
        class="appearance-none bg-white border border-gray-200 rounded-lg
               pl-3 pr-8 py-2 text-sm focus:outline-none
               focus:ring-2 focus:ring-[var(--primary-color)]/30
               focus:border-[var(--primary-color)] transition cursor-pointer"
      >
        @if (includeAll) {
          <option value="">All Statuses</option>
        }
        @for (s of statuses; track s) {
          @if (!exclude.includes(s)) {
            <option [value]="s">{{ cfg[s].label }}</option>
          }
        }
      </select>
      <lucide-icon
        [img]="ChevronDown"
        [size]="14"
        class="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"
      ></lucide-icon>
    </div>
  `,
})
export class OrderStatusSelectComponent {
  /** Currently selected value — pass `signal()` or a plain string */
  @Input() value: string = '';

  /** When true, an "All Statuses" empty-value option is prepended (for filter UIs) */
  @Input() includeAll = false;

  /** Status values that should be hidden from the dropdown */
  @Input() exclude: OrderStatus[] = [];

  /** Emits the newly selected value */
  @Output() valueChange = new EventEmitter<string>();

  readonly ChevronDown = ChevronDown;
  readonly statuses: readonly OrderStatus[] = ORDER_STATUSES;
  readonly cfg = ORDER_STATUS_CONFIG;

  onSelect(event: Event): void {
    this.valueChange.emit((event.target as HTMLSelectElement).value);
  }
}
