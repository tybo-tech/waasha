export type PricingModel = 'fixed' | 'hourly' | 'starting_at';

export interface ServiceData {
  title: string;
  description: string;
  price: number;
  pricing_model: PricingModel;
  duration_minutes: number;
  image_url?: string;
  category_id: number;
  service_radius_km?: number;
  tags?: string[];
  is_active: boolean;
}
