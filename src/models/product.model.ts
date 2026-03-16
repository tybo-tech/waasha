export interface Product {
  id: number;
  name: string;
  sizeKg: number;
  price: number;
  imageUrl: string;
  /** Cost of a new/empty cylinder if the customer has no exchange. Set per-product in admin. */
  cylinderPrice?: number;
  /** Current stock level. undefined = not tracked (treat as in-stock). 0 = out of stock. */
  stock?: number;
  /** Product status: 'active' | 'draft' | 'outOfStock' | 'archived' */
  status?: string;
}
