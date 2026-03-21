import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { combineLatest, map, switchMap } from 'rxjs';
import { BookingsService } from '../../services/bookings.service';
import { ProvidersService } from '../../services/providers.service';
import { BookingModalComponent } from '../../shared/components/booking-modal/booking-modal.component';
import { StarRatingComponent } from '../../shared/components/star-rating/star-rating.component';
import { Service } from '../../shared/models/service.model';
import { Router } from '@angular/router';
import { UserService } from '../../../services/user.service';
import { AuthUiService } from '../../../services/auth-ui.service';

@Component({
  selector: 'app-provider-profile',
  standalone: true,
  imports: [CommonModule, BookingModalComponent, StarRatingComponent],
  template: `
    <section class="section" *ngIf="vm$ | async as vm">
      <div class="container" *ngIf="vm.provider; else notFound">
        <div class="card" style="padding:0;overflow:hidden;margin-bottom:1.5rem">
          <img
            [src]="vm.provider.cover_url || fallbackCover"
            [alt]="vm.provider.business_name"
            style="height:320px;width:100%;object-fit:cover"
          />
          <div style="padding:1.5rem;display:grid;grid-template-columns:auto 1fr auto;gap:1rem;align-items:center">
            <img
              [src]="vm.provider.photo_url || fallbackAvatar(vm.provider.business_name)"
              [alt]="vm.provider.business_name"
              style="width:72px;height:72px;border-radius:50%;object-fit:cover"
            />
            <div style="flex:1">
              <h2 style="margin-bottom:0.35rem">{{ vm.provider.business_name }}</h2>
              <div style="display:flex;gap:0.75rem;align-items:center;flex-wrap:wrap">
                <app-star-rating [rating]="vm.provider.rating || 0" />
                <span class="text-muted">{{ vm.provider.rating }} · {{ vm.provider.review_count }} reviews</span>
                <span class="badge badge-primary">{{ vm.provider.category | titlecase }}</span>
                <span class="badge" [ngClass]="vm.provider.status === 'active' ? 'badge-success' : vm.provider.status === 'pending' ? 'badge-warning' : 'badge-danger'">
                  {{ vm.provider.status | titlecase }}
                </span>
              </div>
              <p class="text-muted" style="margin-top:0.65rem">{{ vm.provider.location }}, {{ vm.provider.city }} · {{ vm.provider.phone }}</p>
            </div>
            <div style="display:grid;gap:0.65rem;justify-items:end">
              <button class="btn btn-primary" (click)="openBooking(vm.services[0])" [disabled]="vm.services.length === 0">
                Book now
              </button>
              <span class="text-muted" style="font-size:0.82rem">Instant booking available</span>
            </div>
          </div>
        </div>

        <div class="grid-4" style="margin-bottom:1.5rem">
          <div class="card" style="padding:1.1rem">
            <p class="text-muted" style="font-size:0.82rem">Rating</p>
            <h3>{{ vm.provider.rating || 0 }}</h3>
          </div>
          <div class="card" style="padding:1.1rem">
            <p class="text-muted" style="font-size:0.82rem">Reviews</p>
            <h3>{{ vm.provider.review_count || 0 }}</h3>
          </div>
          <div class="card" style="padding:1.1rem">
            <p class="text-muted" style="font-size:0.82rem">Services</p>
            <h3>{{ vm.services.length }}</h3>
          </div>
          <div class="card" style="padding:1.1rem">
            <p class="text-muted" style="font-size:0.82rem">Provider type</p>
            <h3 style="font-size:1rem">{{ vm.provider.provider_type | titlecase }}</h3>
          </div>
        </div>

        <div class="grid-2" style="align-items:start">
          <div class="card">
            <h3 style="margin-bottom:0.75rem">About</h3>
            <p class="text-muted">{{ vm.provider.description || 'No provider description yet.' }}</p>
            <p style="margin-top:0.8rem">📍 {{ vm.provider.location }}, {{ vm.provider.city }}</p>
            <p>📞 {{ vm.provider.phone }}</p>
            <div style="margin-top:1rem;padding-top:1rem;border-top:1px solid var(--border)">
              <p class="text-muted" style="font-size:0.9rem">Owner contact</p>
              <strong>{{ vm.provider.owner_email }}</strong>
            </div>
          </div>

          <div class="card">
            <h3 style="margin-bottom:0.75rem">Services</h3>
            <div style="display:grid;gap:0.75rem">
              <button
                type="button"
                class="btn btn-outline"
                style="justify-content:space-between;align-items:flex-start;padding:1rem"
                *ngFor="let service of vm.services"
                (click)="openBooking(service)"
              >
                <span style="text-align:left">
                  <strong style="display:block;font-size:0.95rem">{{ service.name }}</strong>
                  <span class="text-muted" style="display:block;font-size:0.82rem;margin-top:0.2rem">{{ service.description || 'Book this service instantly online.' }}</span>
                  <span class="text-muted" style="display:block;font-size:0.8rem;margin-top:0.45rem">{{ service.duration_minutes || 30 }} mins</span>
                </span>
                <strong style="white-space:nowrap">R{{ service.price }}</strong>
              </button>
            </div>
          </div>
        </div>
      </div>

      <ng-template #notFound>
        <div class="container">
          <div class="card" style="text-align:center">
            <h3>Provider not found</h3>
            <p class="text-muted">The requested profile could not be loaded.</p>
          </div>
        </div>
      </ng-template>
    </section>

    <app-booking-modal
      [open]="isBookingModalOpen"
      [selectedService]="selectedService"
      (close)="closeModal()"
      (confirm)="confirmBooking($event)"
    />

    <div *ngIf="showAuthPrompt" class="modal" role="dialog" aria-modal="true" aria-label="Sign in required">
      <div class="modal-backdrop" (click)="closeAuthPrompt()"></div>
      <div class="modal-card" style="max-width:460px">
        <h3 style="margin-bottom:.5rem">Sign in to confirm your booking</h3>
        <p class="text-muted" style="margin-bottom:1rem">
          Please sign in as a client, or create an account if you are new to Waasha.
        </p>
        <div style="display:flex;gap:.75rem;flex-wrap:wrap">
          <button class="btn btn-primary" (click)="goToLogin()">Log In</button>
          <button class="btn btn-outline" (click)="goToSignup()">Create Account</button>
          <button class="btn btn-ghost" (click)="closeAuthPrompt()">Cancel</button>
        </div>
      </div>
    </div>
  `,
})
export class ProviderProfileComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly providersService = inject(ProvidersService);
  private readonly bookingsService = inject(BookingsService);
  private readonly userService = inject(UserService);
  private readonly authUi = inject(AuthUiService);

  isBookingModalOpen = false;
  showAuthPrompt = false;
  selectedService?: Service;

  readonly providerId = this.route.paramMap.pipe(map((params) => params.get('id') || ''));

  readonly vm$ = this.providerId.pipe(
    switchMap((id) =>
      combineLatest({
        provider: this.providersService.getProviderById(id),
        services: this.providersService.getServicesByProvider(id),
      })
    )
  );

  fallbackCover =
    'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?w=1200&q=80';

  fallbackAvatar(name: string): string {
    return `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}`;
  }

  openBooking(service?: Service): void {
    if (!service) {
      return;
    }

    this.selectedService = service;
    this.isBookingModalOpen = true;
  }

  closeModal(): void {
    this.isBookingModalOpen = false;
    this.selectedService = undefined;
  }

  closeAuthPrompt(): void {
    this.showAuthPrompt = false;
  }

  goToLogin(): void {
    this.authUi.returnUrl.set(this.router.url);
    this.showAuthPrompt = false;
    this.router.navigate(['/login']);
  }

  goToSignup(): void {
    this.authUi.returnUrl.set(this.router.url);
    this.showAuthPrompt = false;
    this.router.navigate(['/signup']);
  }

  confirmBooking(payload: {
    customerName: string;
    customerEmail: string;
    date: string;
    timeSlot: string;
    durationMinutes: number;
    notes?: string;
  }): void {
    if (!this.selectedService) {
      return;
    }

    const user = this.userService.getUser;
    if (!user) {
      this.showAuthPrompt = true;
      return;
    }

    const service = this.selectedService;
    this.providersService.getProviderById(service.provider_id).subscribe((provider) => {
      if (!provider) {
        return;
      }

      this.bookingsService.createBooking({
        customer_email: payload.customerEmail,
        customer_name: payload.customerName,
        provider_id: provider.id,
        provider_name: provider.business_name,
        service_id: service.id,
        service_name: service.name,
        date: payload.date,
        time_slot: `${payload.timeSlot} (${payload.durationMinutes} mins)`,
        price: service.price,
        notes: payload.notes,
      });

      this.closeModal();
    });
  }
}
