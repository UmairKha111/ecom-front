import { adminApi, publicApi } from './axios';
import type {
  Product,
  ProductListResponse,
  SingleProductResponse,
} from '../types/product';

export async function listProducts(): Promise<Product[]> {
  const { data } = await publicApi.get<ProductListResponse>(
    '/api/product/list'
  );

  if (data && data.success === false) {
    throw new Error(data.message || 'Failed to load products.');
  }

  const products = data?.products ?? data?.data ?? [];
  return Array.isArray(products) ? products : [];
}

export async function getProductById(id: string): Promise<Product> {
  const { data } = await publicApi.get<SingleProductResponse>(
    `/api/product/single/${id}`
  );

  if (data && data.success === false) {
    throw new Error(data.message || 'Product not found.');
  }

  const product = data?.product ?? data?.data;

  if (!product) {
    throw new Error('Product details were not returned by the server.');
  }

  return product;
}

export async function addProduct(
  formData: FormData
): Promise<{ success: boolean; message?: string; product?: Product }> {
  const { data } = await adminApi.post('/api/product/add', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });

  if (data && data.success === false) {
    throw new Error(data.message || 'Failed to create product.');
  }

  return data;
}

export async function removeProduct(
  id: string
): Promise<{ success: boolean; message?: string }> {
  const { data } = await adminApi.post('/api/product/remove', { id });

  if (data && data.success === false) {
    throw new Error(data.message || 'Failed to remove product.');
  }

  return data;
}

export async function updateProduct(
  id: string,
  formData: FormData
): Promise<{ success: boolean; message?: string; product?: Product }> {
  const { data } = await adminApi.patch(
    `/api/product/update/${id}`,
    formData,
    {
      headers: { 'Content-Type': 'multipart/form-data' },
    }
  );

  if (data && data.success === false) {
    throw new Error(data.message || 'Failed to update product.');
  }

  return data;
}
