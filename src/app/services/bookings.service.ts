import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, map, Observable, tap } from 'rxjs';
import { Booking } from '../shared/models/booking.model';

@Injectable({ providedIn: 'root' })
export class BookingsService {
  private bookingsState = new BehaviorSubject<Booking[] | null>(null);

  constructor(private http: HttpClient) {}

  getBookings(): Observable<Booking[]> {
    if (!this.bookingsState.value) {
      this.http
        .get<Booking[]>('/mock/bookings.json')
        .pipe(tap((items) => this.bookingsState.next(items)))
        .subscribe();
    }

    return this.bookingsState.pipe(map((items) => items ?? []));
  }

  getBookingsByProvider(providerId: string): Observable<Booking[]> {
    return this.getBookings().pipe(
      map((items) => items.filter((booking) => booking.provider_id === providerId))
    );
  }

  createBooking(payload: Omit<Booking, 'id' | 'status'>): Booking {
    const current = this.bookingsState.value ?? [];
    const booking: Booking = {
      id: `b${Date.now()}`,
      status: 'confirmed',
      ...payload,
    };

    this.bookingsState.next([booking, ...current]);
    return booking;
  }
}
