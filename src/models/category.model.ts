export interface ServiceCategory {
  id: number;
  name: string;
  iconUrl: string; // image or vector URL
}

/** JSON payload stored inside collection_data.data for collection_id = 'categories' */
export interface CategoryData {
  name: string;
  slug: string;
  icon: string;        // lucide icon key e.g. 'scissors', 'wrench', 'sparkles'
  image_url?: string;  // uploaded category image (replaces icon for display when present)
  description: string;
  color: string;       // hex e.g. '#7C5CFF'
}
