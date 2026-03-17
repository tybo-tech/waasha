export type FilterOperator = 'equals' | 'contains' | 'greater_than' | 'less_than' | 'in';
export type FilterType = 'string' | 'number' | 'date';

export interface ICollectionFilter {
  field: string;
  operator: FilterOperator;
  value: any;
  type?: FilterType;
}

export interface ICollectionFindParams {
  collection_id: string;
  website_id: string;
  // Native column filters — indexed, fast
  user_ref_id?: number;
  owner_user_id?: number;
  entity_ref_id?: number;
  status_id?: number;
  // JSON field filters — flexible
  filters?: ICollectionFilter[];
  sortBy?: string;
  sortOrder?: 'ASC' | 'DESC';
  limit?: number;
  offset?: number;
}

export interface ICollectionData<T = any, J = any> {
  id: number;
  slug?: string;
  collection_id: CollectionIds;
  parent_id: number;
  website_id: string;
  company_id?: string;
  // Promoted relational columns — use these for efficient querying
  user_ref_id?: number | null;    // assigned user / provider user id
  owner_user_id?: number | null;  // record owner
  entity_ref_id?: number | null;  // related entity (e.g. service id)
  status_id?: number | null;
  sort_order?: number;
  is_featured?: boolean;
  data: T;
  created_at?: string;
  updated_at?: string;
  created_by?: number;
  updated_by?: number;
  selected?: boolean;
  children?: ICollectionData<J>[];
}
export type CollectionIds =
  | 'products'
  | 'categories'
  | 'services'
  | 'bookings'
  | 'provider_availability'
  | 'reviews'
  | 'provider_settings'
  | 'example'
  | 'contact_details'
  | 'website_settings';

export enum CollectionNames {
  WebsiteId = 'waasha',
  Example = 'example',
  ExampleSubCollection = 'example_subcollection',
  Categories = 'categories',
  Services = 'services',
  Bookings = 'bookings',
  ProviderAvailability = 'provider_availability',
  Reviews = 'reviews',
  ProviderSettings = 'provider_settings',
  ContactDetails = 'contact_details',
  WebsiteSettings = 'website_settings',
}
