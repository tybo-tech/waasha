export type PricingModel = 'fixed' | 'hourly' | 'starting_at';

export type TravelMode = 'provider_travels' | 'customer_comes_to_provider' | 'both';

/**
 * Stored in collection_id = 'provider_settings', parent_id = provider user id.
 * One record per provider; update in place via updateData().
 */
export interface ProviderSettingsData {
  service_radius_km: number;
  travel_mode: TravelMode;
  base_callout_fee?: number;
  bio?: string;
  business_name?: string;
  profile_image_url?: string;
}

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
