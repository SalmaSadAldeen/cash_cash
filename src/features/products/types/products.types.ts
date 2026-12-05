export type ProductItemKind = "ALL" | "READY_MADE_PACKAGE" | "INDIVIDUAL_ITEMS";
export type ProductSortField = "createdAt" | "price" | "name";
export type SortOrder = "asc" | "desc";

export interface ThemeOption {
  code: string;
  name: string;
  sortOrder?: number;
}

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
  productType?: "READY_MADE_PACKAGE" | "INDIVIDUAL_ITEMS" | null;
  themes?: Array<{ code: string; name: string }>;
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

export interface ThemesResponse {
  data: ThemeOption[];
}

export interface ProductsQueryParams {
  q?: string;
  category?: string;
  productType?: "ALL" | "READY_MADE_PACKAGE" | "INDIVIDUAL_ITEMS";
  themes?: string;
  minPrice?: string;
  maxPrice?: string;
  page?: number;
  limit?: number;
  sort?: ProductSortField;
  order?: SortOrder;
}
