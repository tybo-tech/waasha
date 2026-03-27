import { CollectionNames } from './ICollection';

export type UserRole = 'client' | 'service_provider' | 'admin' | 'super';


/** Single place for all flexible data */
export interface UserMetadata {
  preferred_contact_method?: 'email' | 'phone' | 'sms' | 'whatsapp';
  service_preferences?: string[];    // shared list of service ids the user is interested in

  // Provider business settings (stored here instead of a separate collection)
  business_name?: string;
  bio?: string;
  travel_mode?: 'provider_travels' | 'customer_comes_to_provider' | 'both';
  service_radius_km?: number;
  base_callout_fee?: number;

  // Provider onboarding model
  provider_type?: 'independent' | 'salon' | 'training_center';
  provider_pricing_tier?: 'solo' | 'team' | 'academy';
  verification_path?: 'manual_review' | 'partner_fast_track';
  affiliated_business_name?: string;
  verification_reference?: string;
  certification_status?: 'certified' | 'not_certified';
}

export interface User {
  id: number;
  website_id: CollectionNames;
  company_id?: string;
  name: string;
  email: string;
  password: string;
  role: UserRole;
  phone: string;
  address: string;
  complex_name?: string;
  unit_number?: string;
  city?: string;
  province?: string;
  suburb?: string;
  postal_code?: string;
  latitude?: string;
  longitude?: string;
  distance_from_company_km?: number;
  directions_url?: string;
  statusId: number;
  created_by: number;
  updated_by: number;
  created_at: string;
  updated_at: string;

  metadata: UserMetadata;

  // New/optional fields
  id_number?: string;
  gender?: string;
  date_of_birth?: string;
  profile_image_url?: string;
  job_title?: string;
  verified_at?: string;
  last_login_at?: string;
  id_document_url?: string;
  is_verified?: number;
  country?: string;
  language_preference?: string;
  notes?: string;
  source?: string;

  // tokens
  token?: string;
  token_expires_at?: string | null;
}

export function initUser(): User {
  return {
    id: 0,
    website_id: CollectionNames.WebsiteId,
    company_id: CollectionNames.WebsiteId,
    name: '',
    email: '',
    password: '',
    role: 'client',
    phone: '',
    address: '',
    complex_name: '',
    unit_number: '',
    city: '',
    province: '',
    suburb: '',
    postal_code: '',
    latitude: '',
    longitude: '',
    distance_from_company_km: 0,
    directions_url: '',
    statusId: 3, // pending
    created_by: 0,
    updated_by: 0,
    created_at: '',
    updated_at: '',
    metadata: {
      preferred_contact_method: 'email',
      service_preferences: [],
      provider_type: 'independent',
      provider_pricing_tier: 'solo',
      verification_path: 'manual_review',
      affiliated_business_name: '',
      verification_reference: '',
      certification_status: 'not_certified',
    },

    // Optional fields
    id_number: '',
    gender: '',
    date_of_birth: '',
    profile_image_url: '',
    job_title: '',
    verified_at: '',
    last_login_at: '',
    id_document_url: '',
    is_verified: 0,
    country: '',
    language_preference: '',
    notes: '',
    source: '',

    // tokens
    token: '',
    token_expires_at: null,
  };
}

export const ROLES: { id: number; name: UserRole }[] = [
  { id: 1, name: 'client' },
  { id: 2, name: 'admin' },
];

export const USER_STATUS = [
  { id: 1, name: 'active' },
  { id: 2, name: 'inactive' },
  { id: 3, name: 'pending' },
  { id: 4, name: 'blocked' },
];
