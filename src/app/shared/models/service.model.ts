export interface Service {
  id: string;
  name: string;
  provider_id: string;
  category: string;
  description?: string;
  price: number;
  duration_minutes?: number;
  image_url?: string;
}
