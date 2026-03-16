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
  filters?: ICollectionFilter[];
  sortBy?: string;
  sortOrder?: 'ASC' | 'DESC';
  limit?: number;
  offset?: number;
}

export interface ICollectionData<T = any, J = any> {
  parent_id: number;
  website_id: string;
  id: number;
  slug?: string;
  collection_id: CollectionIds; // e.g., 'products', 'categories', etc.
  data: T; // JSON data (inputs, styles, etc.)
  created_at?: string;
  updated_at?: string;
  selected?: boolean; // Used for checkboxes
  children?: ICollectionData<J>[]; // For hierarchical data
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
  | 'contact_details';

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
}
