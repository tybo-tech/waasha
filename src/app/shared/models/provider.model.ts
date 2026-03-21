export interface Provider {
  id: string;
  business_name: string;
  owner_email: string;
  category: 'barbers' | 'hair_salons' | 'nail_technicians' | 'beauty_services' | 'car_wash';
  description?: string;
  photo_url?: string;
  cover_url?: string;
  location?: string;
  city?: string;
  phone?: string;
  rating?: number;
  review_count?: number;
  is_featured?: boolean;
  status: 'active' | 'pending' | 'suspended';
  provider_type: 'independent' | 'centre_staff';
}
