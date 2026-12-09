import { publicApi } from './axios';

export interface ContactPayload {
  name: string;
  email: string;
  phone?: string;
  subject?: string;
  message: string;
}

export async function submitContactForm(
  payload: ContactPayload
): Promise<{ success: boolean; message?: string }> {
  const { data } = await publicApi.post('/api/contact', payload);
  if (data && data.success === false) {
    throw new Error(data.message || 'Unable to submit your inquiry.');
  }
  return data;
}
