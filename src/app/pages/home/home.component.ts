import { Component, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { map } from 'rxjs';
import { ProvidersService } from '../../services/providers.service';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <section class="hero">
      <div class="container hero-shell">
        <div class="hero-copy">
          <div class="hero-badge"><span class="hero-dot"></span> Book Trusted Local Professionals</div>
          <h1 style="color:white;margin-bottom:1rem">
            Beauty &amp; Care,<br />
            <span style="color:hsl(43,67%,72%)">On Demand</span>
          </h1>
          <p style="color:rgba(255,255,255,0.72);font-size:1.08rem;margin-bottom:2rem;max-width:600px">
            Connect with top-rated barbers, stylists, nail artists and more in your area. Book appointments instantly.
          </p>
          <div class="hero-search-box hero-search-row" style="display:flex;gap:12px;flex-wrap:wrap">
            <input
              [(ngModel)]="searchQuery"
              placeholder="What service are you looking for?"
              style="flex:1;min-width:220px;background:#fff"
            />
            <input
              [(ngModel)]="location"
              placeholder="City or location"
              style="width:220px;background:#fff"
            />
            <button class="btn btn-accent btn-lg" (click)="search()">Search</button>
          </div>

          <div style="display:flex;gap:12px;align-items:center;flex-wrap:wrap;margin-top:1.5rem">
            <button class="btn btn-pill hero-main-cta" type="button" (click)="viewAllProviders()">Browse All Services</button>
            <button class="hero-link-btn" type="button" (click)="goToBecomeProvider()">Are you a service provider? Join free →</button>
          </div>

          <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:2rem;overflow-x:auto;padding-bottom:0.25rem">
            <button
              *ngFor="let cat of categories"
              class="btn btn-pill hero-pill"
              (click)="searchByCategory(cat.value)"
            >
              {{ cat.label }}
            </button>
          </div>
        </div>
      </div>
    </section>

    <section class="section" id="categories" style="padding-top:4rem;padding-bottom:3rem">
      <div class="container">
        <div style="text-align:center;margin-bottom:2rem">
          <h2>Browse by Category</h2>
          <p class="text-muted" style="font-size:2rem">Find the perfect service for you</p>
        </div>

        <div class="browse-grid">
          <button type="button" class="browse-card browse-card-large" *ngFor="let tile of categoryTiles; let i = index" [class.browse-card-featured]="i === 0" (click)="searchByCategory(tile.value)">
            <img [src]="tile.image" [alt]="tile.label" />
            <div class="browse-overlay">
              <div class="browse-pill">{{ tile.badge }}</div>
              <h3>{{ tile.label }}</h3>
              <p>{{ tile.providers }} providers</p>
              <span>{{ tile.description }}</span>
            </div>
          </button>
        </div>
      </div>
    </section>

    <section class="section" style="padding-top:1rem;padding-bottom:2rem">
      <div class="container trust-strip" style="display:none">
        <div>
          <p style="font-weight:700">Secure payments</p>
          <p class="text-muted" style="font-size:0.9rem">Trusted checkout and protected bookings</p>
        </div>
        <img src="/images/payment-methods.png" alt="Supported payment methods" style="height:34px;width:auto;object-fit:contain;max-width:100%" />
      </div>
    </section>

    <section class="section" style="padding-top:1rem" id="top-rated">
      <div class="container">
        <div style="display:flex;justify-content:space-between;align-items:end;gap:1rem;flex-wrap:wrap;margin-bottom:1.25rem">
          <div>
            <h2>Top Rated Providers</h2>
            <p class="text-muted">Trusted by thousands of customers</p>
          </div>
          <button class="btn btn-ghost" type="button" (click)="viewAllProviders()" style="font-weight:700">View all →</button>
        </div>

        <div class="grid-4" *ngIf="topProviders$ | async as providers">
          <a class="top-card" *ngFor="let provider of providers" [routerLink]="['/provider', provider.id]">
            <div class="top-card-image-wrap">
              <img [src]="provider.cover_url || fallbackProviderCover" [alt]="provider.business_name" class="top-card-image" />
              <span class="top-card-tag">{{ provider.categoryLabel }}</span>
            </div>
            <div class="top-card-body">
              <h3>{{ provider.business_name }}</h3>
              <p class="top-rating">⭐ {{ provider.rating | number:'1.1-1' }} ({{ provider.review_count }} reviews)</p>
              <p class="top-location">📍 {{ provider.location }}, {{ provider.city }}</p>
            </div>
          </a>
        </div>
      </div>
    </section>

    <section class="section" id="how-it-works">
      <div class="container">
        <div style="text-align:center;margin-bottom:2rem">
          <h2>Join Waasha Today</h2>
          <p class="text-muted" style="font-size:2rem">Whether you're looking for services or offering them — we've got you covered</p>
        </div>

        <div class="grid-2">
          <div class="join-card-light">
            <p class="join-pill-light">FOR CUSTOMERS</p>
            <h3 style="font-size:3rem;margin-bottom:0.75rem">Find &amp; Book Services</h3>
            <p class="text-muted" style="font-size:1.1rem;max-width:520px;margin-bottom:1.2rem">
              Discover top-rated beauty and grooming professionals in your area. Book instantly, pay securely.
            </p>
            <div class="join-list">
              <div>🔎 Find top-rated professionals near you</div>
              <div>📅 Book appointments in seconds</div>
              <div>🛡 Verified providers you can trust</div>
            </div>
            <button class="btn btn-outline btn-pill join-main-btn" type="button" (click)="viewAllProviders()">Find Services Near Me →</button>
          </div>

          <div class="join-card-dark">
            <p class="join-pill-dark">FOR PROFESSIONALS</p>
            <h3 style="font-size:3rem;margin-bottom:0.75rem;color:#fff">Grow Your Business</h3>
            <p style="font-size:1.1rem;color:rgba(255,255,255,0.82);max-width:520px;margin-bottom:1.2rem">
              Join thousands of service providers earning more with Waasha. Set your own schedule, manage bookings effortlessly.
            </p>
            <div class="join-list-dark">
              <div>👥 Reach thousands of new customers</div>
              <div>💰 Grow your revenue effortlessly</div>
              <div>⭐ Build your reputation with reviews</div>
            </div>
            <button class="btn btn-accent btn-pill join-main-btn" type="button" (click)="goToBecomeProvider()">Get Started Free →</button>
          </div>
        </div>
      </div>
    </section>
  `,
})
export class HomeComponent {
  private readonly providersService = inject(ProvidersService);

  searchQuery = '';
  location = '';
  selectedCategory = '';
  fallbackProviderCover = 'https://images.unsplash.com/photo-1560066984-138dadb4c035?w=700&q=80';

  readonly topProviders$ = this.providersService.getProviders().pipe(
    map((providers) =>
      [...providers]
        .sort(
          (a, b) =>
            (b.rating ?? 0) - (a.rating ?? 0) || (b.review_count ?? 0) - (a.review_count ?? 0)
        )
        .slice(0, 4)
        .map((provider) => ({
          ...provider,
          categoryLabel: this.categoryLabel(provider.category),
        }))
    )
  );

  categories = [
    { value: 'barbers', label: 'Barbers' },
    { value: 'hair_salons', label: 'Hair Salons' },
    { value: 'nail_technicians', label: 'Nail Technicians' },
    { value: 'beauty_services', label: 'Beauty Services' },
    { value: 'car_wash', label: 'Car Wash' },
  ];

  categoryTiles = [
    {
      value: 'barbers',
      label: 'Barbers',
      providers: '120+',
      badge: 'Barbers',
      description: 'Professional haircuts & grooming',
      image: 'https://images.unsplash.com/photo-1503951458645-643d53bfd90f?w=1200&q=80',
    },
    {
      value: 'hair_salons',
      label: 'Hair Salons',
      providers: '85+',
      badge: 'Hair Salons',
      description: 'Styling, coloring & treatments',
      image: 'https://images.unsplash.com/photo-1521590832167-7bcbfaa6381f?w=1200&q=80',
    },
    {
      value: 'nail_technicians',
      label: 'Nail Technicians',
      providers: '95+',
      badge: 'Nail Technicians',
      description: 'Manicures, pedicures & nail art',
      image: 'https://images.unsplash.com/photo-1604902396830-aca29e19b067?w=1200&q=80',
    },
    {
      value: 'beauty_services',
      label: 'Beauty Services',
      providers: '110+',
      badge: 'Beauty Services',
      description: 'Facials, makeup & skincare',
      image: 'https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?w=1200&q=80',
    },
    {
      value: 'car_wash',
      label: 'Car Wash',
      providers: '60+',
      badge: 'Car Wash',
      description: 'Mobile & in-shop car care',
      image: 'https://images.unsplash.com/photo-1607860108855-64acf2078ed9?w=1200&q=80',
    },
  ];

  constructor(private router: Router) {}

  search(): void {
    this.router.navigate(['/search'], {
      queryParams: { q: this.searchQuery, city: this.location },
    });
  }

  searchByCategory(cat: string): void {
    this.selectedCategory = cat;
    this.router.navigate(['/search'], { queryParams: { category: cat } });
  }

  viewAllProviders(): void {
    this.router.navigate(['/search']);
  }

  goToBecomeProvider(): void {
    this.router.navigate(['/become-provider']);
  }

  goToLogin(): void {
    this.router.navigate(['/login']);
  }

  private categoryLabel(value: string): string {
    const match = this.categories.find((category) => category.value === value);
    return match?.label || 'Service';
  }
}
