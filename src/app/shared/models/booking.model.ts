export interface Booking {
  id: string;
  customer_email: string;
  customer_name: string;
  provider_id: string;
  provider_name: string;
  service_id: string;
  service_name: string;
  date: string;
  time_slot: string;
  price: number;
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled';
  notes?: string;
}
