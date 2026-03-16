export interface OrderItem {
  productId: number;
  name: string;
  sizeKg: number;
  price: number;
  quantity: number;
  imageUrl: string;
  lineTotal: number;
  /** How many units in this line needed a new empty cylinder */
  newCylinderQty?: number;
  /** Cost of the new empty cylinder(s) for this line (cylinderUnitCost × newCylinderQty) */
  cylinderCost?: number;
}

export interface OrderDelivery {
  name: string;
  email: string;
  phone: string;
  address: string;
  suburb: string;
  city: string;
  province: string;
  postalCode: string;
  deliveryNotes: string;
  deliveryFee?: number;
  deliveryDistanceKm?: number;
  /** Snapshot of fee settings at the time the order was placed */
  deliveryFeeEnabled?: boolean;
  deliveryFreeKm?: number;      // first N km free
  deliveryRatePerKm?: number;   // R per km above the threshold
  deliveryBaseFee?: number;     // fixed charge added for any chargeable delivery
  /** Human-readable reason why delivery was free (distance within threshold, fee disabled, etc.) */
  deliveryFreeReason?: string;
}

export interface CylinderCondition {
  confirmed: boolean;        // customer ticked the checkbox
  notes: string;             // free-text notes about condition
  images: string[];          // uploaded support image URLs
}

export type OrderStatus = 'pending' | 'confirmed' | 'in_transit' | 'delivered' | 'cancelled';

export type PaymentMethod = 'payfast' | 'cash_on_delivery' | 'card_on_delivery';

export interface OrderPayment {
  method: PaymentMethod;
  status: 'paid' | 'pending' | 'failed';
  paidAt: string;            // ISO timestamp
  payfastToken?: string;     // pf_payment_id from PayFast return URL query params
  amountPaid?: number;       // actual amount received (admin-captured for COD)
  notes?: string;
}

export interface AdminNote {
  text: string;
  createdAt: string;   // ISO timestamp
  createdBy: string;   // e.g. 'Admin'
}

/** Everything saved in ONE collection record. parent_id = user.id */
export interface OrderPayload {
  userId: number;
  status: OrderStatus;
  subtotal?: number;
  cylinderTotal?: number;
  deliveryFee?: number;
  total: number;
  createdAt: string;
  delivery: OrderDelivery;
  items: OrderItem[];
  cylinderCondition: CylinderCondition;
  payment?: OrderPayment;
  adminNotes?: AdminNote[];
}

// ─── Status config ────────────────────────────────────────────────────────────

/** All statuses in logical progression order */
export const ORDER_STATUSES: readonly OrderStatus[] = [
  'pending', 'confirmed', 'in_transit', 'delivered', 'cancelled',
] as const;

/** Terminal statuses — shown in History, not Active */
export const HISTORY_STATUSES: ReadonlySet<OrderStatus> = new Set<OrderStatus>([
  'delivered', 'cancelled',
]);

export interface OrderStatusMeta {
  label: string;
  /** Tailwind bg + text classes for the pill badge */
  badgeColors: string;
  /** Tailwind text color for stat counters */
  statColor: string;
}

/** Single source of truth for every status label and colour */
export const ORDER_STATUS_CONFIG: Record<OrderStatus, OrderStatusMeta> = {
  pending:    { label: 'Pending',    badgeColors: 'bg-yellow-100 text-yellow-700', statColor: 'text-yellow-600' },
  confirmed:  { label: 'Confirmed',  badgeColors: 'bg-blue-100   text-blue-700',   statColor: 'text-blue-600'   },
  in_transit: { label: 'In Transit', badgeColors: 'bg-indigo-100 text-indigo-700', statColor: 'text-indigo-600' },
  delivered:  { label: 'Delivered',  badgeColors: 'bg-green-100  text-green-700',  statColor: 'text-green-600'  },
  cancelled:  { label: 'Cancelled',  badgeColors: 'bg-red-100    text-red-700',    statColor: 'text-red-600'    },
};

const _BADGE_BASE = 'text-xs font-bold px-2.5 py-1 rounded-full ';

/** Returns the full Tailwind class string for a status pill badge */
export function orderStatusBadgeClass(status: string): string {
  const cfg = ORDER_STATUS_CONFIG[status as OrderStatus];
  return _BADGE_BASE + (cfg?.badgeColors ?? 'bg-gray-100 text-gray-600');
}

/** Returns the human-readable label for a status */
export function orderStatusLabel(status: string): string {
  return ORDER_STATUS_CONFIG[status as OrderStatus]?.label ?? status;
}

// ─── Payment method config ────────────────────────────────────────────────────

export interface PaymentMethodMeta {
  label: string;
  badgeColors: string;
}

export const PAYMENT_METHOD_CONFIG: Record<PaymentMethod, PaymentMethodMeta> = {
  payfast:           { label: '✓ Paid Online',    badgeColors: 'bg-green-100 text-green-700'   },
  cash_on_delivery:  { label: 'Cash on Delivery', badgeColors: 'bg-blue-100 text-blue-700'     },
  card_on_delivery:  { label: 'Card on Delivery', badgeColors: 'bg-purple-100 text-purple-700' },
};

const _PAYMENT_BADGE_BASE = 'text-xs font-semibold px-2 py-0.5 rounded-full ';

export function paymentMethodLabel(method: string): string {
  return PAYMENT_METHOD_CONFIG[method as PaymentMethod]?.label ?? method;
}

export function paymentMethodBadgeClass(method: string): string {
  const cfg = PAYMENT_METHOD_CONFIG[method as PaymentMethod];
  return _PAYMENT_BADGE_BASE + (cfg?.badgeColors ?? 'bg-gray-100 text-gray-600');
}
