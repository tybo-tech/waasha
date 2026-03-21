import { Component, Input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { Provider } from '../../models/provider.model';
import { StarRatingComponent } from '../star-rating/star-rating.component';

@Component({
  selector: 'app-provider-card',
  standalone: true,
  imports: [RouterLink, CommonModule, StarRatingComponent],
  template: `
    <div class="card provider-card" style="padding:0;cursor:pointer" [routerLink]="['/provider', provider.id]">
      <div style="position:relative">
      <img [src]="provider.cover_url || fallbackCover"
           class="provider-card-cover" [alt]="provider.business_name" />
        <span *ngIf="provider.is_featured" class="badge badge-accent" style="position:absolute;top:12px;left:12px">Top rated</span>
      </div>
      <div style="padding:1rem">
        <div style="display:flex;align-items:center;gap:10px;margin-bottom:8px">
          <img [src]="provider.photo_url || fallbackAvatar"
               [alt]="provider.business_name"
               style="width:40px;height:40px;border-radius:50%;object-fit:cover;border:2px solid var(--primary-light)" />
          <div>
            <h3 style="font-size:1rem;margin:0">{{ provider.business_name }}</h3>
            <span class="badge badge-primary" style="font-size:0.7rem">{{ provider.category | titlecase }}</span>
          </div>
        </div>
        <div style="display:flex;align-items:center;justify-content:space-between;gap:10px">
          <app-star-rating [rating]="provider.rating || 0" />
          <span class="text-muted" style="font-size:0.8rem">
            {{ provider.rating | number:'1.1-1' }} ({{ provider.review_count }} reviews)
          </span>
        </div>
        <p class="text-muted" style="font-size:0.85rem;margin-top:8px">📍 {{ provider.location }}, {{ provider.city }}</p>
        <p class="text-muted" style="font-size:0.85rem;margin-top:6px;min-height:2.7em">{{ provider.description }}</p>
        <div style="display:flex;justify-content:space-between;align-items:center;margin-top:12px;padding-top:12px;border-top:1px solid var(--border)">
          <span class="text-primary" style="font-size:0.85rem;font-weight:700">View profile</span>
          <span class="badge" [ngClass]="provider.status === 'active' ? 'badge-success' : provider.status === 'pending' ? 'badge-warning' : 'badge-danger'">
            {{ provider.status | titlecase }}
          </span>
        </div>
      </div>
    </div>
  `,
})
export class ProviderCardComponent {
  @Input() provider!: Provider;

  get fallbackAvatar(): string {
    return `https://ui-avatars.com/api/?name=${encodeURIComponent(this.provider.business_name)}`;
  }

  fallbackCover =
    'https://images.unsplash.com/photo-1560066984-138dadb4c035?w=400&q=80';
}
