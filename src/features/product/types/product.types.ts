export type ProductColor = {
  name: "white" | "yellow" | "crimson" | "black";
  label: string;
  value: string;
};

export type ProductPackageItem = {
  name: string;
  count: number;
};

export type Product = {
  id: string;
  name?: string;
  title: string;
  subtitle: string;
  description: string;
  images: string[];
  imageUrl?: string | null;
  cardImage?: string;
  kind?: "package" | "single";
  stock?: number;
  isActive?: boolean;
  colors: ProductColor[];
  capacities: string[];
  packageItems: ProductPackageItem[];
  deposit: number;
  price: number;
  priceRaw?: string;
  currency: string;
  rating: number;
  category: string;
  productType?: string;
};

export type ProductSelectionState = {
  selectedColor: ProductColor | null;
  selectedCapacity: string | null;
  notes: string;
};

export type ProductReview = {
  id: string;
  author: string;
  rating: number;
  comment: string;
  createdAt?: string;
};

export type ProductReviewsResult = {
  reviews: ProductReview[];
  averageRating?: number;
};
