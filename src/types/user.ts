export interface User {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  address?: {
    street?: string;
    city?: string;
    state?: string;
    pinCode?: string;
    zipcode?: string;
    country?: string;
  };
  createdAt?: string;
}

export interface AuthResponse {
  success: boolean;
  user?: User;
  data?: User;
  token?: string;
  message?: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterPayload {
  name: string;
  email: string;
  password: string;
}

export interface EditProfilePayload {
  name: string;
  email?: string;
  phone?: string;
}

export interface ChangePasswordPayload {
  currentPassword?: string;
  oldPassword?: string;
  newPassword: string;
}
