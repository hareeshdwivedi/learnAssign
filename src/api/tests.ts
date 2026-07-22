import { apiClient } from './client';
import type { ApiResponse, CreateTestPayload, Test } from '../types';

export async function fetchTests() {
  const { data } = await apiClient.get<ApiResponse<Test[]>>('/tests');
  return data.data;
}

export async function fetchTestById(id: string) {
  const { data } = await apiClient.get<ApiResponse<Test>>(`/tests/${id}`);
  return data.data;
}

export async function createTest(payload: CreateTestPayload) {
  const { data } = await apiClient.post<ApiResponse<Test>>('/tests', payload);
  return data.data;
}

export async function updateTest(id: string, payload: Partial<CreateTestPayload>) {
  const { data } = await apiClient.put<ApiResponse<Test>>(`/tests/${id}`, payload);
  return data.data;
}

export async function deleteTest(id: string) {
  const { data } = await apiClient.delete<ApiResponse<null>>(`/tests/${id}`);
  return data;
}

export async function publishTest(id: string, payload: Partial<CreateTestPayload>) {
  return updateTest(id, { ...payload, status: 'live' });
}
