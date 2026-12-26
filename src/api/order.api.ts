
import { adminApi, customerApi, paymentApi } from './axios';
import type {
  Order,
  OrderResponse,
  PlaceOrderPayload,
  RazorpayCreateResponse,
  VerifyRazorpayPayload,
} from '../types/order';

export async function placeCodOrder(
  payload: PlaceOrderPayload
): Promise<OrderResponse> {
  const { data } = await customerApi.post<OrderResponse>(
    '/api/order/place',
    payload
  );

  if (data && data.success === false) {
    throw new Error(data.message || 'Unable to place COD order.');
  }

  return data;
}

export async function createRazorpayOrder(
  payload: PlaceOrderPayload
): Promise<RazorpayCreateResponse> {
  const { data } = await customerApi.post<RazorpayCreateResponse>(
    '/api/order/razorpay',
    payload
  );

  if (data && data.success === false) {
    throw new Error(data.message || 'Unable to initiate Razorpay payment.');
  }

  return data;
}

export async function verifyRazorpayPayment(
  payload: VerifyRazorpayPayload
): Promise<OrderResponse> {
  const { data } = await paymentApi.post<OrderResponse>(
    '/api/order/verifyRazorpay',
    payload
  );

  if (data && data.success === false) {
    throw new Error(data.message || 'Razorpay verification failed.');
  }

  return data;
}

/**
 * Recovery helper:
 * Finds an existing order using its MongoDB order ID.
 * Used when Razorpay verification request times out.
 */
export async function getUserOrderById(
  orderId: string
): Promise<Order | null> {
  const { data } = await paymentApi.post<OrderResponse>(
    '/api/order/userorders',
    {}
  );

  if (data && data.success === false) {
    throw new Error(data.message || 'Unable to check payment status.');
  }

  const orders = data?.orders ?? data?.data ?? [];

  if (!Array.isArray(orders)) {
    return null;
  }

  return orders.find((order) => order._id === orderId) ?? null;
}

export async function getUserOrders(): Promise<Order[]> {
  const { data } = await customerApi.post<OrderResponse>(
    '/api/order/userorders',
    {}
  );

  if (data && data.success === false) {
    throw new Error(data.message || 'Unable to retrieve your orders.');
  }

  const orders = data?.orders ?? data?.data ?? [];

  return Array.isArray(orders) ? orders : [];
}

export async function getAllOrders(): Promise<Order[]> {
  const { data } = await adminApi.get<OrderResponse>(
    '/api/order/list'
  );

  if (data && data.success === false) {
    throw new Error(data.message || 'Unable to retrieve order list.');
  }

  const orders = data?.orders ?? data?.data ?? [];

  return Array.isArray(orders) ? orders : [];
}

export async function updateOrderStatus(
  orderId: string,
  status: string
): Promise<{ success: boolean; message?: string }> {
  const { data } = await adminApi.post(
    '/api/order/status',
    { orderId, status }
  );

  if (data && data.success === false) {
    throw new Error(data.message || 'Unable to update order status.');
  }

  return data;
}


export async function approveOrderAndCreateShipment(orderId: string, weightGrams: number): Promise<OrderResponse> {
  const { data } = await adminApi.post<OrderResponse>('/api/order/approve-shipment', { orderId, weightGrams });
  if (!data || data.success === false) throw new Error(data?.message || 'Could not create ShipBhai shipment.');
  return data;
}
