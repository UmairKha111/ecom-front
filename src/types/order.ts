export interface OrderAddress {
  firstName?: string;
  lastName?: string;
  name?: string;
  email: string;
  phone: string;
  street: string;
  city: string;
  state: string;
  zipcode?: string;
  pinCode?: string;
  country: string;
}

export interface OrderItemPayload {
  _id?: string;
  itemId?: string;
  productId?: string;
  name: string;
  price: number;
  image?: string[];
  size: string;
  quantity: number;
  category?: string;
  subCategory?: string;
}

export interface Order {
  _id: string;
  userId?: string;
  items: OrderItemPayload[];
  amount: number;
  address: OrderAddress;
  status: string;
  paymentMethod: string;
  payment: boolean;
  date?: number;
  createdAt?: string;
  updatedAt?: string;
  shipment?: {
    status?: 'pending' | 'created' | 'failed';
    weightGrams?: number | null;
    shipBhaiOrderId?: string | null;
    awbNumber?: string | null;
    trackingUrl?: string | null;
    error?: string | null;
  };
}

export interface PlaceOrderPayload {
  items: OrderItemPayload[];
  amount: number;
  address: OrderAddress;
}

export interface RazorpayOrderData {
  id: string;
  amount: number;
  currency?: string;
  key?: string;
  key_id?: string;
  receipt?: string;
}

export interface RazorpayCreateResponse {
  success: boolean;
  order?: RazorpayOrderData;
  razorpayOrder?: RazorpayOrderData;
  key?: string;
  key_id?: string;
  message?: string;
}

export interface VerifyRazorpayPayload {
  razorpayOrderId: string;
  razorpayPaymentId: string;
  signature: string;
}

export interface OrderResponse {
  success: boolean;
  order?: Order;
  orders?: Order[];
  data?: Order[];
  message?: string;
}
