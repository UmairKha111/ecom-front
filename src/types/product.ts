export interface Product {
  _id: string;
  name: string;
  description: string;
  price: number;
  image: string[];
  category: string;
  subCategory: string;
  sizes: string[];
  bestseller?: boolean;
  date?: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface ProductListResponse {
  success: boolean;
  products?: Product[];
  data?: Product[];
  message?: string;
}

export interface SingleProductResponse {
  success: boolean;
  product?: Product;
  data?: Product;
  message?: string;
}

export interface UpdateProductPayload {
  name: string;
  category: string;
  subCategory: string;
  price: number;
}
