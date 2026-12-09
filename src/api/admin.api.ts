import { publicApi, setAdminToken } from './axios';

export interface AdminLoginPayload {
  email: string;
  password: string;
}

export interface AdminLoginResponse {
  success: boolean;
  token?: string;
  message?: string;
}

export async function loginAdmin(payload: AdminLoginPayload): Promise<string> {
  const { data } = await publicApi.post<AdminLoginResponse>('/api/admin/login', payload);
  if (!data || data.success === false || !data.token) {
    throw new Error(data?.message || 'Invalid administrator credentials.');
  }
  setAdminToken(data.token);
  return data.token;
}
