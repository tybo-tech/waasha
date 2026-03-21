import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { combineLatest, map } from 'rxjs';
import { BookingsService } from '../../services/bookings.service';
import { ProvidersService } from '../../services/providers.service';
import { Service } from '../../shared/models/service.model';

@Component({
  selector: 'app-provider-dashboard',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <section class="section">
      <div class="container" style="display:grid;gap:1rem">
        <h2>Provider Dashboard</h2>

        <div class="grid-3">
          <div class="card">
            <p class="text-muted">Total bookings</p>
            <h3>{{ (stats$ | async)?.totalBookings }}</h3>
          </div>
          <div class="card">
            <p class="text-muted">Revenue</p>
            <h3>R{{ (stats$ | async)?.revenue }}</h3>
          </div>
          <div class="card">
            <p class="text-muted">Rating</p>
            <h3>{{ (stats$ | async)?.rating }}</h3>
          </div>
        </div>

        <div class="tabs">
          <button class="tab" [class.active]="activeTab === 'bookings'" (click)="activeTab = 'bookings'">Bookings</button>
          <button class="tab" [class.active]="activeTab === 'services'" (click)="activeTab = 'services'">Services</button>
          <button class="tab" [class.active]="activeTab === 'profile'" (click)="activeTab = 'profile'">Profile</button>
        </div>

        <div *ngIf="activeTab === 'bookings'" class="card" style="display:grid;gap:0.8rem">
          <div *ngFor="let booking of providerBookings$ | async" style="display:flex;justify-content:space-between;gap:1rem;flex-wrap:wrap">
            <div>
              <h3 style="font-size:1rem">{{ booking.service_name }}</h3>
              <p class="text-muted">{{ booking.customer_name }} · {{ booking.date }} {{ booking.time_slot }}</p>
            </div>
            <span class="badge" [ngClass]="'status-' + booking.status">{{ booking.status | titlecase }}</span>
          </div>
        </div>

        <div *ngIf="activeTab === 'services'" class="card" style="display:grid;gap:1rem">
          <div style="display:flex;justify-content:space-between;align-items:center">
            <h3>Your Services</h3>
            <button class="btn btn-primary btn-sm" (click)="openServiceModal()">Add Service</button>
          </div>

          <div *ngFor="let service of providerServices" style="display:flex;justify-content:space-between;align-items:center;gap:1rem;border:1px solid var(--border);border-radius:var(--radius);padding:0.75rem">
            <div>
              <strong>{{ service.name }}</strong>
              <p class="text-muted">{{ service.duration_minutes }} mins</p>
            </div>
            <div style="display:flex;align-items:center;gap:0.8rem">
              <strong>R{{ service.price }}</strong>
              <button class="btn btn-outline btn-sm" (click)="editService(service)">Edit</button>
            </div>
          </div>
        </div>

        <div *ngIf="activeTab === 'profile'" class="card">
          <h3 style="margin-bottom:0.8rem">Business Profile</h3>
          <p class="text-muted">Crown Fade Studio · Cape Town</p>
          <p class="text-muted">Owner: owner@crownfade.co.za</p>
          <p class="text-muted">Status: Active provider</p>
        </div>
      </div>
    </section>

    <div *ngIf="showServiceModal" style="position:fixed;inset:0;background:rgba(17,28,33,.55);display:grid;place-items:center;padding:1rem;z-index:90">
      <form class="card" [formGroup]="serviceForm" (ngSubmit)="saveService()" style="width:min(520px,100%);display:grid;gap:0.8rem">
        <h3>{{ editIndex === -1 ? 'Add Service' : 'Edit Service' }}</h3>
        <input formControlName="name" placeholder="Service name" />
        <input formControlName="price" type="number" placeholder="Price" />
        <input formControlName="duration_minutes" type="number" placeholder="Duration minutes" />
        <textarea formControlName="description" rows="3" placeholder="Description"></textarea>
        <div style="display:flex;justify-content:flex-end;gap:0.5rem">
          <button type="button" class="btn btn-outline" (click)="closeServiceModal()">Cancel</button>
          <button type="submit" class="btn btn-primary" [disabled]="serviceForm.invalid">Save</button>
        </div>
      </form>
    </div>
  `,
})
export class ProviderDashboardComponent {
  private readonly bookingsService = inject(BookingsService);
  private readonly providersService = inject(ProvidersService);
  private readonly fb = inject(FormBuilder);

  activeTab: 'bookings' | 'services' | 'profile' = 'bookings';
  showServiceModal = false;
  editIndex = -1;

  providerId = 'p1';

  providerServices: Service[] = [];
  providerBookings$ = this.bookingsService.getBookingsByProvider(this.providerId);

  readonly stats$ = combineLatest([
    this.providerBookings$,
    this.providersService.getProviderById(this.providerId),
  ]).pipe(
    map(([bookings, provider]) => ({
      totalBookings: bookings.length,
      revenue: bookings.reduce((sum, booking) => sum + booking.price, 0),
      rating: provider?.rating ?? 0,
    }))
  );

  readonly serviceForm = this.fb.nonNullable.group({
    name: ['', Validators.required],
    price: [0, [Validators.required, Validators.min(1)]],
    duration_minutes: [30, [Validators.required, Validators.min(5)]],
    description: [''],
  });

  constructor() {
    this.providersService.getServicesByProvider(this.providerId).subscribe((services) => {
      this.providerServices = [...services];
    });
  }

  openServiceModal(): void {
    this.editIndex = -1;
    this.serviceForm.reset({
      name: '',
      price: 0,
      duration_minutes: 30,
      description: '',
    });
    this.showServiceModal = true;
  }

  editService(service: Service): void {
    this.editIndex = this.providerServices.findIndex((item) => item.id === service.id);
    this.serviceForm.patchValue(service);
    this.showServiceModal = true;
  }

  closeServiceModal(): void {
    this.showServiceModal = false;
  }

  saveService(): void {
    if (this.serviceForm.invalid) {
      this.serviceForm.markAllAsTouched();
      return;
    }

    const value = this.serviceForm.getRawValue();

    const next: Service = {
      id: this.editIndex === -1 ? `local-${Date.now()}` : this.providerServices[this.editIndex].id,
      provider_id: this.providerId,
      category: 'barbers',
      name: value.name,
      price: Number(value.price),
      duration_minutes: Number(value.duration_minutes),
      description: value.description,
    };

    if (this.editIndex === -1) {
      this.providerServices = [next, ...this.providerServices];
    } else {
      this.providerServices[this.editIndex] = next;
      this.providerServices = [...this.providerServices];
    }

    this.closeServiceModal();
  }
}
