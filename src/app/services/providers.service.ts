import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { map, Observable, shareReplay } from 'rxjs';
import { Provider } from '../shared/models/provider.model';
import { Service } from '../shared/models/service.model';

export interface ProviderSearchParams {
  q?: string;
  city?: string;
  category?: Provider['category'] | '';
  sort?: 'rating' | 'reviews';
}

@Injectable({ providedIn: 'root' })
export class ProvidersService {
  private readonly http = inject(HttpClient);

  private providers$ = this.http
    .get<Provider[]>('/mock/providers.json')
    .pipe(shareReplay(1));

  private services$ = this.http
    .get<Service[]>('/mock/services.json')
    .pipe(shareReplay(1));

  getProviders(): Observable<Provider[]> {
    return this.providers$;
  }

  getProviderById(id: string): Observable<Provider | undefined> {
    return this.providers$.pipe(map((items) => items.find((p) => p.id === id)));
  }

  getServices(): Observable<Service[]> {
    return this.services$;
  }

  getServicesByProvider(providerId: string): Observable<Service[]> {
    return this.services$.pipe(
      map((items) => items.filter((service) => service.provider_id === providerId))
    );
  }

  searchProviders(params: ProviderSearchParams): Observable<Provider[]> {
    return this.providers$.pipe(
      map((providers) => {
        const q = (params.q ?? '').trim().toLowerCase();
        const city = (params.city ?? '').trim().toLowerCase();
        const category = params.category ?? '';

        let filtered = providers.filter((provider) => {
          const byCategory = !category || provider.category === category;
          const byCity = !city || (provider.city ?? '').toLowerCase().includes(city);
          const byQuery =
            !q ||
            provider.business_name.toLowerCase().includes(q) ||
            (provider.description ?? '').toLowerCase().includes(q);
          return byCategory && byCity && byQuery;
        });

        if (params.sort === 'reviews') {
          filtered = [...filtered].sort(
            (a, b) => (b.review_count ?? 0) - (a.review_count ?? 0)
          );
        } else {
          filtered = [...filtered].sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0));
        }

        return filtered;
      })
    );
  }
}
