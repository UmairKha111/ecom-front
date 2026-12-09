import { customerApi } from './axios';
import type {
  AuthResponse,
  ChangePasswordPayload,
  EditProfilePayload,
  LoginPayload,
  RegisterPayload,
  User,
} from '../types/user';

export async function registerUser(payload: RegisterPayload): Promise<AuthResponse> {
  const { data } = await customerApi.post<AuthResponse>('/api/user/register', payload);
  if (data && data.success === false) {
    throw new Error(data.message || 'Unable to register account.');
  }
  return data;
}

export async function loginUser(payload: LoginPayload): Promise<AuthResponse> {
  const { data } = await customerApi.post<AuthResponse>('/api/user/login', payload);
  if (data && data.success === false) {
    throw new Error(data.message || 'Invalid email or password.');
  }
  return data;
}

export async function logoutUser(): Promise<{ success: boolean; message?: string }> {
  const { data } = await customerApi.post('/api/user/logout');
  if (data && data.success === false) {
    throw new Error(data.message || 'Unable to sign out.');
  }
  return data;
}

export async function getCurrentUser(): Promise<User | null> {
  const { data } = await customerApi.get<AuthResponse>('/api/user/me');
  if (!data || data.success === false) {
    return null;
  }
  return data.user ?? data.data ?? null;
}

export async function editProfile(payload: EditProfilePayload): Promise<AuthResponse> {
  const { data } = await customerApi.patch<AuthResponse>('/api/user/edit-profile', payload);
  if (data && data.success === false) {
    throw new Error(data.message || 'Unable to update profile.');
  }
  return data;
}

export async function changePassword(payload: ChangePasswordPayload): Promise<{ success: boolean; message?: string }> {
  const { data } = await customerApi.patch('/api/user/change-password', payload);
  if (data && data.success === false) {
    throw new Error(data.message || 'Unable to change password.');
  }
  return data;
}
