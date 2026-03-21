import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-star-rating',
  standalone: true,
  template: `
    <span class="stars" [title]="rating.toFixed(1)">
      {{ fullStars }}{{ halfStar }}{{ emptyStars }}
    </span>
  `,
})
export class StarRatingComponent {
  @Input() rating = 0;

  get fullStars(): string {
    return '★'.repeat(Math.floor(this.rating));
  }

  get halfStar(): string {
    return this.rating % 1 >= 0.5 ? '☆' : '';
  }

  get emptyStars(): string {
    const count = 5 - Math.ceil(this.rating);
    return '✩'.repeat(Math.max(count, 0));
  }
}
