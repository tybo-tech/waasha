import { Injectable, signal } from '@angular/core';
import { Product } from '../models/product.model';

export type ProductFormMode = 'create' | 'edit';

@Injectable({ providedIn: 'root' })
export class ProductUiService {
  isOpen = signal(false);
  mode = signal<ProductFormMode>('create');
  currentProduct = signal<Product | null>(null);

  openCreate() {
    this.mode.set('create');
    this.currentProduct.set(null);
    this.isOpen.set(true);
  }

  openEdit(product: Product) {
    this.mode.set('edit');
    this.currentProduct.set({ ...product });
    this.isOpen.set(true);
  }

  close() {
    this.isOpen.set(false);
    this.currentProduct.set(null);
  }
}
