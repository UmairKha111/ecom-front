import { customerApi } from './axios';
import type { BackendCartData, CartResponse } from '../types/cart';

export async function getCart(): Promise<BackendCartData> {
  const { data } = await customerApi.get<CartResponse>('/api/cart/get');
  if (data && data.success === false) {
    throw new Error(data.message || 'Unable to load shopping bag.');
  }
  return data?.cartData ?? data?.data ?? {};
}

export async function addToCart(itemId: string, size: string): Promise<CartResponse> {
  const { data } = await customerApi.post<CartResponse>('/api/cart/add', { itemId, size });
  if (data && data.success === false) {
    throw new Error(data.message || 'Unable to add item to bag.');
  }
  return data;
}

export async function updateCartQuantity(
  itemId: string,
  size: string,
  quantity: number
): Promise<CartResponse> {
  const { data } = await customerApi.patch<CartResponse>('/api/cart/update', {
    itemId,
    size,
    quantity,
  });
  if (data && data.success === false) {
    throw new Error(data.message || 'Unable to update bag quantity.');
  }
  return data;
}
