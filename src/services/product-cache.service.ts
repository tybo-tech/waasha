import { Injectable, inject, signal } from '@angular/core';
import { Observable, shareReplay, tap } from 'rxjs';
import { CollectionDataService } from './collection.data.service';
import { CollectionNames, ICollectionData } from '../models/ICollection';
import { Product } from '../models/product.model';

interface ProductPayload {
  name: string;
  sizeKg: number;
  price: number;
  cylinderPrice?: number;
  imageUrl?: string;
  sku?: string;
  description?: string;
  stock?: number;
  category?: string;
  status?: string;
}

@Injectable({ providedIn: 'root' })
export class ProductCacheService {
  private collectionService = inject(CollectionDataService<ProductPayload>);

  /** Shared, replayed observable — network request fires only once per app session. */
  private products$: Observable<ICollectionData<ProductPayload>[]> | null = null;

  /** Reactive signal — populated after the first fetch completes. */
  readonly products = signal<Product[]>([]);
  readonly isLoaded = signal(false);

  /** Returns the cached observable, kicking off a fetch the first time. */
  getProducts(): Observable<ICollectionData<ProductPayload>[]> {
    if (!this.products$) {
      this.products$ = this.collectionService
        .getDataByCollectionId(CollectionNames.Products)
        .pipe(
          tap(raw => {
            this.products.set(raw.map(r => this.toProduct(r)));
            this.isLoaded.set(true);
          }),
          shareReplay(1),
        );
    }
    return this.products$;
  }

  /** Call this after a create/update/delete so the next getProducts() re-fetches. */
  invalidate(): void {
    this.products$ = null;
    this.isLoaded.set(false);
    this.products.set([]);
  }

  private toProduct(r: ICollectionData<ProductPayload>): Product {
    return {
      id:            r.id,
      name:          r.data.name,
      sizeKg:        r.data.sizeKg,
      price:         r.data.price,
      imageUrl:      r.data.imageUrl ?? '',
      cylinderPrice: r.data.cylinderPrice,
      stock:         r.data.stock,
      status:        r.data.status,
    };
  }
}
