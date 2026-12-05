export interface CartServiceItem {
  code: string;
  name: string;
  pricingType: string;
  baseAmount: string;
  amount: string;
}

export interface CartItem {
  id: number;
  productId: number;
  name: string;
  imageUrl: string | null;
  unitPrice: string;
  quantity: number;
  subtotal: string;
  stock: number;
  isAvailable: boolean;
  productType?: "READY_MADE_PACKAGE" | "INDIVIDUAL_ITEMS" | null;
}

export interface CartResponse {
  id: number | null;
  items: CartItem[];
  services?: CartServiceItem[];
  totalItems: number;
  productsAmount?: string;
  servicesAmount?: string;
  totalAmount: string;
  currency: string;
  updatedAt?: string | null;
}

export interface AddCartItemRequest {
  productId: number;
  quantity: number;
}

export interface UpdateCartItemRequest {
  quantity: number;
}

export interface CartDisplayItem
  extends Pick<CartItem, "id" | "productId" | "name" | "quantity" | "isAvailable"> {
  imageUrl: string;
  colorLabel: string;
  guestCount: number;
  rentalDate: string;
  unitPrice: number;
  deposit: number;
}