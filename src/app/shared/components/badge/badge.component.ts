import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-badge',
  standalone: true,
  imports: [CommonModule],
  template: `<span class="badge" [ngClass]="variantClass">{{ text }}</span>`,
})
export class BadgeComponent {
  @Input() text = '';
  @Input() variant:
    | 'primary'
    | 'accent'
    | 'success'
    | 'warning'
    | 'danger'
    | 'muted' = 'muted';

  get variantClass(): string {
    return `badge-${this.variant}`;
  }
}
