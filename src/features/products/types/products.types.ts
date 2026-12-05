export type ProductItemKind = "all" | "package" | "single";
export type ProductSortField = "createdAt" | "price" | "name";
export type SortOrder = "asc" | "desc";

export interface Product {
  id: number;
  name: string;
  description: string;
  category: string;
  price: string;
  stock: number;
  images: string[];
  imageUrl: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  // Existing presentation fields are kept optional for future API expansions.
  kind?: "package" | "single";
  rating?: number;
  maxGuests?: number;
  theme?: string;
  colors?: string[];
  availableDates?: string[];
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface ProductsListResponse {
  data: Product[];
  meta: PaginationMeta;
}

export interface ProductsQueryParams {
  q?: string;
  category?: string;
  minPrice?: string;
  maxPrice?: string;
  page?: number;
  limit?: number;
  sort?: ProductSortField;
  order?: SortOrder;
  kind?: ProductItemKind;
  date?: string;
  theme?: string;
  color?: string;
}
