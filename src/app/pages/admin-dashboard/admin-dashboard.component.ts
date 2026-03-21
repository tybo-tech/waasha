import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { combineLatest, map } from 'rxjs';
import { ProvidersService } from '../../services/providers.service';
import { BookingsService } from '../../services/bookings.service';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule],
  template: `
    <section class="section">
      <div class="container" style="display:grid;gap:1rem">
        <h2>Admin Dashboard</h2>
        <p class="text-muted">Platform snapshot for providers, bookings and performance.</p>

        <div class="grid-4">
          <div class="card">
            <p class="text-muted">Providers</p>
            <h3>{{ (stats$ | async)?.providers }}</h3>
          </div>
          <div class="card">
            <p class="text-muted">Pending Providers</p>
            <h3>{{ (stats$ | async)?.pendingProviders }}</h3>
          </div>
          <div class="card">
            <p class="text-muted">Bookings</p>
            <h3>{{ (stats$ | async)?.bookings }}</h3>
          </div>
          <div class="card">
            <p class="text-muted">Revenue</p>
            <h3>R{{ (stats$ | async)?.revenue }}</h3>
          </div>
        </div>

        <div class="card">
          <h3 style="margin-bottom:0.8rem">Provider Approvals</h3>
          <div *ngFor="let provider of pendingProviders$ | async" style="display:flex;justify-content:space-between;align-items:center;padding:0.6rem 0;border-bottom:1px solid var(--border)">
            <span>{{ provider.business_name }} · {{ provider.city }}</span>
            <span class="badge status-pending">Pending</span>
          </div>
        </div>
      </div>
    </section>
  `,
})
export class AdminDashboardComponent {
  private readonly providersService = inject(ProvidersService);
  private readonly bookingsService = inject(BookingsService);

  readonly providers$ = this.providersService.getProviders();
  readonly bookings$ = this.bookingsService.getBookings();

  readonly pendingProviders$ = this.providers$.pipe(
    map((items) => items.filter((provider) => provider.status === 'pending'))
  );

  readonly stats$ = combineLatest([this.providers$, this.bookings$]).pipe(
    map(([providers, bookings]) => ({
      providers: providers.length,
      pendingProviders: providers.filter((provider) => provider.status === 'pending').length,
      bookings: bookings.length,
      revenue: bookings.reduce((sum, booking) => sum + booking.price, 0),
    }))
  );
}
