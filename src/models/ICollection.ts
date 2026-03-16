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
  | 'orders'
  | 'orders_items'
  | 'addresses'
  | 'contact_details';

export enum CollectionNames {
  WebsiteId = 'hot-gas',
  Products = 'products',
  Categories = 'categories',
  Orders = 'orders',
  OrderItems = 'orders_items',
  Addresses = 'addresses',
  ContactDetails = 'contact_details',
}
