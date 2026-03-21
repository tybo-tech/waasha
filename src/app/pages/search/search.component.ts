import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { startWith, switchMap } from 'rxjs';
import { ProviderCardComponent } from '../../shared/components/provider-card/provider-card.component';
import { ProvidersService } from '../../services/providers.service';
import { Provider } from '../../shared/models/provider.model';

@Component({
  selector: 'app-search',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, ProviderCardComponent],
  template: `
    <section class="section">
      <div class="container" style="display:grid;gap:1.2rem">
        <div class="card" style="background:linear-gradient(135deg,var(--primary),var(--primary-dark));color:white;overflow:hidden;position:relative">
          <div style="position:relative;display:grid;gap:0.75rem">
            <p style="font-size:0.8rem;letter-spacing:0.08em;text-transform:uppercase;color:rgba(255,255,255,0.72)">Discovery</p>
            <h2 style="color:white">Find services near you</h2>
            <p style="max-width:680px;color:rgba(255,255,255,0.82)">
              Search by category, city, name and sort by quality signals to find the best provider for your next booking.
            </p>
          </div>
        </div>

        <div>
          <h2>Find Services</h2>
          <p class="text-muted">Search by category, city, name and sort by quality signals.</p>
        </div>

        <form [formGroup]="filtersForm" class="card" style="display:grid;gap:1rem">
          <div style="display:flex;gap:8px;flex-wrap:wrap">
            <button
              type="button"
              class="btn btn-pill"
              *ngFor="let cat of categories"
              [class.btn-primary]="filtersForm.value.category === cat.value"
              [class.btn-outline]="filtersForm.value.category !== cat.value"
              (click)="setCategory(cat.value)"
            >
              {{ cat.label }}
            </button>
          </div>

          <div class="grid-3">
            <div>
              <label class="text-muted" style="display:block;margin-bottom:0.4rem">Search</label>
              <input formControlName="q" placeholder="e.g. silk press, beard fade" />
            </div>
            <div>
              <label class="text-muted" style="display:block;margin-bottom:0.4rem">City</label>
              <input formControlName="city" placeholder="e.g. Cape Town" />
            </div>
            <div>
              <label class="text-muted" style="display:block;margin-bottom:0.4rem">Sort by</label>
              <select formControlName="sort">
                <option value="rating">Highest Rating</option>
                <option value="reviews">Most Reviews</option>
              </select>
            </div>
          </div>

          <div style="display:flex;justify-content:space-between;align-items:center;gap:1rem;flex-wrap:wrap;padding-top:0.25rem">
            <p class="text-muted" style="font-size:0.88rem">
              Matching results update automatically as you change filters.
            </p>
            <button class="btn btn-outline btn-sm" type="button" (click)="resetFilters()">Reset filters</button>
          </div>
        </form>

        <div style="display:flex;justify-content:space-between;align-items:center;gap:1rem;flex-wrap:wrap">
          <div>
            <p class="text-muted">{{ (providers$ | async)?.length || 0 }} providers found</p>
            <p style="font-weight:700">{{ resultHeadline }}</p>
          </div>
          <div class="badge badge-muted">Sorted by {{ filtersForm.getRawValue().sort === 'reviews' ? 'most reviews' : 'highest rating' }}</div>
        </div>

        <div class="grid-3" *ngIf="providers$ | async as providers">
          <app-provider-card *ngFor="let provider of providers" [provider]="provider" />
        </div>

        <div *ngIf="(providers$ | async)?.length === 0" class="card" style="text-align:center">
          <h3>No matching providers</h3>
          <p class="text-muted" style="max-width:440px;margin:0.5rem auto 1rem">
            Try another city, clear the category, or search for a broader service name.
          </p>
          <button class="btn btn-primary" type="button" (click)="resetFilters()">Show all providers</button>
        </div>
      </div>
    </section>
  `,
})
export class SearchComponent {
  private readonly fb = inject(FormBuilder);
  private readonly providersService = inject(ProvidersService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  readonly categories: Array<{ label: string; value: Provider['category'] | '' }> = [
    { label: 'All', value: '' },
    { label: 'Barbers', value: 'barbers' },
    { label: 'Hair Salons', value: 'hair_salons' },
    { label: 'Nail Technicians', value: 'nail_technicians' },
    { label: 'Beauty', value: 'beauty_services' },
    { label: 'Car Wash', value: 'car_wash' },
  ];

  readonly filtersForm = this.fb.nonNullable.group({
    q: '',
    city: '',
    category: '' as Provider['category'] | '',
    sort: 'rating' as 'rating' | 'reviews',
  });

  readonly providers$ = this.filtersForm.valueChanges.pipe(
    startWith(this.filtersForm.getRawValue()),
    switchMap((filters) => this.providersService.searchProviders(filters))
  );

  constructor() {
    const params = this.route.snapshot.queryParams;
    this.filtersForm.patchValue(
      {
        q: params['q'] ?? '',
        city: params['city'] ?? '',
        category: params['category'] ?? '',
      },
      { emitEvent: false }
    );

    this.filtersForm.valueChanges.subscribe((value) => {
      this.router.navigate([], {
        relativeTo: this.route,
        queryParams: {
          q: value.q || null,
          city: value.city || null,
          category: value.category || null,
          sort: value.sort || null,
        },
        queryParamsHandling: 'merge',
      });
    });
  }

  get resultHeadline(): string {
    const value = this.filtersForm.getRawValue();
    if (value.category) {
      const selected = this.categories.find((category) => category.value === value.category);
      return selected ? `${selected.label} in focus` : 'Recommended providers';
    }

    if (value.city) {
      return `Popular picks in ${value.city}`;
    }

    return 'Recommended providers';
  }

  setCategory(category: Provider['category'] | ''): void {
    this.filtersForm.patchValue({ category });
  }

  resetFilters(): void {
    this.filtersForm.reset({
      q: '',
      city: '',
      category: '',
      sort: 'rating',
    });
  }
}
