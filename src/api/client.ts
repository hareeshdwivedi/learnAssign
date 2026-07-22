import axios, { type AxiosError, type InternalAxiosRequestConfig } from 'axios';
import { API_BASE_URL, TOKEN_KEY } from '../utils/constants';

/** Transient gateway errors worth retrying (the staging backend is flaky). */
const RETRYABLE_STATUS = [502, 503, 504];
/** Only retry idempotent methods so retries can never create duplicate records. */
const RETRYABLE_METHODS = ['get', 'put', 'delete', 'head', 'options'];
const MAX_RETRIES = 3;

type RetryConfig = InternalAxiosRequestConfig & { _retryCount?: number };

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 30000,
});

apiClient.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError<{ message?: string }>) => {
    if (error.response?.status === 401) {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem('preproute_auth_user');
      if (!window.location.pathname.includes('/login')) {
        window.location.href = '/login';
      }
      return Promise.reject(error);
    }

    const config = error.config as RetryConfig | undefined;
    const method = config?.method?.toLowerCase();
    const status = error.response?.status;
    // No response => network/timeout error; treat as transient.
    const isTransient = status === undefined || RETRYABLE_STATUS.includes(status);
    const isIdempotent = Boolean(method && RETRYABLE_METHODS.includes(method));

    if (config && isIdempotent && isTransient) {
      config._retryCount = (config._retryCount ?? 0) + 1;
      if (config._retryCount <= MAX_RETRIES) {
        const backoff = 400 * 2 ** (config._retryCount - 1);
        await new Promise((resolve) => setTimeout(resolve, backoff));
        return apiClient(config);
      }
    }

    return Promise.reject(error);
  },
);

export function getErrorMessage(error: unknown, fallback = 'Something went wrong'): string {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as { message?: string; errors?: Array<{ msg?: string }> };
    if (data?.errors && Array.isArray(data.errors) && data.errors[0]?.msg) {
      return data.errors.map((item) => item.msg).join(', ');
    }
    return data?.message ?? error.message ?? fallback;
  }
  if (error instanceof Error) return error.message;
  return fallback;
}
