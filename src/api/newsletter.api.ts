import { publicApi } from './axios';

export async function subscribeNewsletter(
  email: string
): Promise<{ success: boolean; message?: string }> {
  const { data } = await publicApi.post('/api/newsletter/subscribe', { email });
  if (data && data.success === false) {
    throw new Error(data.message || 'Unable to subscribe right now.');
  }
  return data;
}
