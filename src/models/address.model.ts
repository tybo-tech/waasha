/**
 * Full delivery address value used by DeliveryAddressFormComponent.
 * Shared between the customer-profile and checkout forms.
 */
export interface DeliveryAddressValue {
  complex_name:   string;
  unit_number:    string;
  street:         string;   // autocomplete display name
  suburb:         string;
  city:           string;
  province:       string;
  postal_code:    string;
  delivery_notes: string;
  latitude:       number | null;
  longitude:      number | null;
}

export function emptyDeliveryAddress(): DeliveryAddressValue {
  return {
    complex_name: '', unit_number: '', street: '', suburb: '',
    city: '', province: '', postal_code: '', delivery_notes: '',
    latitude: null, longitude: null,
  };
}

/** Resolved address emitted by AddressAutocompleteComponent */
export interface AddressResult {
  /** Human-readable full address string */
  displayName: string;
  lat: number;
  lon: number;
  /** Structured fields auto-populated from Photon — all optional */
  street?: string;
  suburb?: string;
  city?: string;
  /** Maps to South African province (Photon `state` field) */
  province?: string;
  postalCode?: string;
  country?: string;
}

// ── Photon (OpenStreetMap / Komoot) API response types ─────────────────────

export interface PhotonResponse {
  type: 'FeatureCollection';
  features: PhotonFeature[];
}

export interface PhotonFeature {
  type: 'Feature';
  geometry: {
    type: 'Point';
    coordinates: [number, number]; // [lon, lat]
  };
  properties: PhotonProperties;
}

export interface PhotonProperties {
  name?: string;
  housenumber?: string;
  street?: string;
  postcode?: string;
  suburb?: string;
  city?: string;
  county?: string;
  state?: string;
  country?: string;
  countrycode?: string;
  osm_type?: string;
  osm_id?: number;
  type?: string;
}
