import { apiClient } from './client';
import type { AuthResponse, LoginCredentials } from '../types';

export async function login(credentials: LoginCredentials) {
  const { data } = await apiClient.post<AuthResponse>('/auth/login', credentials);
  return data;
}
