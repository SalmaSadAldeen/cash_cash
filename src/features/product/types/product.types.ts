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
  title: string;
  subtitle: string;
  description: string;
  images: string[];
  cardImage?: string;
  kind?: "package" | "single";
  colors: ProductColor[];
  capacities: string[];
  packageItems: ProductPackageItem[];
  deposit: number;
  price: number;
  currency: string;
  rating: number;
  category: string;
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
};
