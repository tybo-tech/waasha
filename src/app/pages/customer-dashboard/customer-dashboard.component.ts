import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { BookingsService } from '../../services/bookings.service';
import { Booking } from '../../shared/models/booking.model';

@Component({
  selector: 'app-customer-dashboard',
  standalone: true,
  imports: [CommonModule],
  template: `
    <section class="section">
      <div class="container" style="display:grid;gap:1.1rem">
        <div>
          <h2>Customer Dashboard</h2>
          <p class="text-muted">Track upcoming appointments and booking history.</p>
        </div>

        <div class="tabs">
          <button class="tab" [class.active]="activeTab === 'upcoming'" (click)="activeTab = 'upcoming'">Upcoming</button>
          <button class="tab" [class.active]="activeTab === 'completed'" (click)="activeTab = 'completed'">Completed</button>
          <button class="tab" [class.active]="activeTab === 'all'" (click)="activeTab = 'all'">All</button>
        </div>

        <div *ngIf="bookings$ | async as bookings" style="display:grid;gap:0.8rem">
          <div class="card" *ngFor="let booking of filteredBookings(bookings)" style="display:flex;justify-content:space-between;gap:1rem;flex-wrap:wrap">
            <div>
              <h3 style="font-size:1rem">{{ booking.service_name }}</h3>
              <p class="text-muted">{{ booking.provider_name }}</p>
              <p class="text-muted">{{ booking.date }} at {{ booking.time_slot }}</p>
            </div>
            <div style="text-align:right">
              <span class="badge" [ngClass]="statusClass(booking.status)">{{ booking.status | titlecase }}</span>
              <p style="margin-top:0.5rem;font-weight:700">R{{ booking.price }}</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  `,
})
export class CustomerDashboardComponent {
  private readonly bookingsService = inject(BookingsService);

  activeTab: 'upcoming' | 'completed' | 'all' = 'upcoming';

  readonly bookings$ = this.bookingsService.getBookings();

  filteredBookings(items: Booking[]): Booking[] {
    return items.filter((booking) => {
      if (this.activeTab === 'all') {
        return true;
      }

      if (this.activeTab === 'completed') {
        return booking.status === 'completed';
      }

      return booking.status === 'confirmed' || booking.status === 'pending';
    });
  }

  statusClass(status: string): string {
    return `status-${status}`;
  }
}
