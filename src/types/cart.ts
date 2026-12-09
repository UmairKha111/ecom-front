export type BackendCartData = Record<string, Record<string, number>>;

export interface CartItem {
  itemId: string;
  size: string;
  quantity: number;
}

export interface CartResponse {
  success: boolean;
  cartData?: BackendCartData;
  data?: BackendCartData;
  message?: string;
}
