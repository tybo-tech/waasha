export type BookingStatus =
  | 'pending'
  | 'accepted'
  | 'in_progress'
  | 'completed'
  | 'cancelled';

export type PaymentMethod =
  | 'payfast'
  | 'cash_on_delivery'
  | 'card_on_delivery';

export interface BookingData {
  service_id: number;
  provider_id: number;
  customer_id: number;
  booking_date: string;   // ISO date e.g. '2026-03-20'
  booking_time: string;   // e.g. '14:00'
  duration_minutes: number;
  total_price: number;
  status: BookingStatus;
  customer_notes?: string;
  provider_notes?: string;
  payment_method?: PaymentMethod;
  payment_status?: 'pending' | 'paid' | 'failed';
  payment_confirmed_at?: string;  // ISO timestamp when payment was confirmed
  payment_cancelled_at?: string;  // ISO timestamp when payment was cancelled
  payfast_payment_id?: string;    // PayFast payment reference
  payfast_payment_status?: string; // PayFast payment status
  // Denormalised display fields (populated on fetch if available)
  service_title?: string;
  customer_name?: string;
  provider_name?: string;
  // Service imagery (denormalised from service at booking time)
  image_url?: string;
  image_urls?: string[];
}
