import { beforeEach, describe, expect, it } from 'vitest';
import { useAuthStore } from './authStore';
import { TOKEN_KEY, USER_KEY } from '../utils/constants';
import type { User } from '../types';

const user: User = {
  id: 'u1',
  userId: 'vedant-admin',
  name: 'Vedant Admin',
  role: 'admin',
  subrole: '',
  phone: '',
  joiningDate: '',
  endDate: '',
  lastActive: '',
  payment: false,
};

describe('authStore', () => {
  beforeEach(() => {
    useAuthStore.getState().logout();
  });

  it('starts unauthenticated', () => {
    const state = useAuthStore.getState();
    expect(state.isAuthenticated).toBe(false);
    expect(state.token).toBeNull();
    expect(state.user).toBeNull();
  });

  it('stores token and user on setAuth and mirrors them to localStorage', () => {
    useAuthStore.getState().setAuth('jwt-123', user);
    const state = useAuthStore.getState();
    expect(state.isAuthenticated).toBe(true);
    expect(state.token).toBe('jwt-123');
    expect(state.user?.userId).toBe('vedant-admin');
    expect(localStorage.getItem(TOKEN_KEY)).toBe('jwt-123');
    expect(localStorage.getItem(USER_KEY)).toContain('vedant-admin');
  });

  it('clears everything on logout', () => {
    useAuthStore.getState().setAuth('jwt-123', user);
    useAuthStore.getState().logout();
    const state = useAuthStore.getState();
    expect(state.isAuthenticated).toBe(false);
    expect(state.token).toBeNull();
    expect(localStorage.getItem(TOKEN_KEY)).toBeNull();
    expect(localStorage.getItem(USER_KEY)).toBeNull();
  });
});
