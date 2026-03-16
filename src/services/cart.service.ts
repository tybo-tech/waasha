import { Injectable, computed, signal } from '@angular/core';
import { Product } from '../models/product.model';

export interface CartItem {
  product: Product;
  quantity: number;
  /** How many of this item's quantity need a brand-new empty cylinder (no exchange) */
  newCylinderQty?: number;
}

const CART_STORAGE_KEY = 'simple_store_cart';

@Injectable({ providedIn: 'root' })
export class CartService {
  private _items = signal<CartItem[]>(this.loadFromStorage());

  readonly items = this._items.asReadonly();

  readonly itemCount = computed(() =>
    this._items().reduce((sum, item) => sum + item.quantity, 0)
  );

  readonly subtotal = computed(() =>
    this._items().reduce((sum, item) => sum + item.product.price * item.quantity, 0)
  );

  /** Total cost of new empty cylinders across all items */
  readonly cylinderTotal = computed(() =>
    this._items().reduce((sum, item) => {
      const newQty = item.newCylinderQty ?? 0;
      if (newQty === 0) return sum;
      return sum + (item.product.cylinderPrice ?? 0) * newQty;
    }, 0)
  );

  addItem(product: Product, quantity: number = 1, newCylinderQty: number = 0): void {
    const current = this._items();
    const existing = current.find(i => i.product.id === product.id);

    const updated = existing
      ? current.map(i =>
          i.product.id === product.id
            ? {
                ...i,
                quantity: i.quantity + quantity,
                newCylinderQty: ((i.newCylinderQty ?? 0) + newCylinderQty) || undefined,
              }
            : i
        )
      : [...current, { product, quantity, newCylinderQty: newCylinderQty || undefined }];

    this.save(updated);
  }

  removeItem(productId: number): void {
    const updated = this._items().filter(i => i.product.id !== productId);
    this.save(updated);
  }

  /** Update how many of a cart item's quantity need a new cylinder */
  setNewCylinderQty(productId: number, qty: number): void {
    const updated = this._items().map(i =>
      i.product.id === productId
        ? { ...i, newCylinderQty: qty > 0 ? qty : undefined }
        : i
    );
    this.save(updated);
  }

  updateQuantity(productId: number, quantity: number): void {
    if (quantity <= 0) {
      this.removeItem(productId);
      return;
    }

    const updated = this._items().map(i => {
      if (i.product.id !== productId) return i;
      // Clamp newCylinderQty so it never exceeds the new quantity
      const newCylinderQty = i.newCylinderQty !== undefined
        ? Math.min(i.newCylinderQty, quantity) || undefined
        : undefined;
      return { ...i, quantity, newCylinderQty };
    });
    this.save(updated);
  }

  clearCart(): void {
    this.save([]);
  }

  private save(items: CartItem[]): void {
    this._items.set(items);
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
  }

  private loadFromStorage(): CartItem[] {
    try {
      const stored = localStorage.getItem(CART_STORAGE_KEY);
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  }
}
