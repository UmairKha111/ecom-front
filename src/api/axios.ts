import axios from 'axios';
import { API_BASE_URL } from '../config/site';

const ADMIN_TOKEN_KEY = 'mahek_admin_token';

export function getAdminToken(): string | null {
  try {
    return localStorage.getItem(ADMIN_TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setAdminToken(token: string): void {
  try {
    localStorage.setItem(ADMIN_TOKEN_KEY, token);
  } catch {}
}

export function clearAdminToken(): void {
  try {
    localStorage.removeItem(ADMIN_TOKEN_KEY);
  } catch {}
}

// General API requests
export const publicApi = axios.create({
  baseURL: API_BASE_URL,
  timeout: 60000,
});

// Customer API requests
export const customerApi = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  timeout: 60000,
});

// Admin API requests
export const adminApi = axios.create({
  baseURL: API_BASE_URL,
  timeout: 60000,
});

// Payment API requests
export const paymentApi = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  timeout: 120000,
});

customerApi.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error?.response?.status === 401) {
      window.dispatchEvent(
        new CustomEvent('mahek:customer-unauthorized')
      );
    }
    return Promise.reject(error);
  }
);

adminApi.interceptors.request.use((config) => {
  const token = getAdminToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

adminApi.interceptors.response.use(
  (response) => response,
  (error) => {
    if (
      error?.response?.status === 401 ||
      error?.response?.status === 403
    ) {
      clearAdminToken();
      window.dispatchEvent(
        new CustomEvent('mahek:admin-unauthorized')
      );
    }
    return Promise.reject(error);
  }
);
