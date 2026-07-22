import { apiClient } from './client';
import type { ApiResponse, CreateQuestionPayload, Question } from '../types';
import { generateId } from '../utils/format';

export async function fetchQuestions() {
  const { data } = await apiClient.get<ApiResponse<Question[]>>('/questions');
  return data.data;
}

export async function fetchQuestionById(id: string) {
  const { data } = await apiClient.get<ApiResponse<Question>>(`/questions/${id}`);
  return data.data;
}

/**
 * Fetches questions by their individual IDs.
 *
 * Preferred over {@link fetchQuestionsByTestId} because it avoids downloading the
 * entire `/questions` collection (which is large and prone to gateway timeouts).
 * Missing/failed IDs are skipped so a single bad record can't break the page.
 *
 * @param ids - Question IDs, typically from a test's `questions` array.
 * @returns The questions that were successfully retrieved, in the original ID order.
 */
export async function fetchQuestionsByIds(ids: string[]): Promise<Question[]> {
  if (!ids.length) return [];
  const results = await Promise.allSettled(ids.map((id) => fetchQuestionById(id)));
  return results
    .filter((result): result is PromiseFulfilledResult<Question> => result.status === 'fulfilled')
    .map((result) => result.value);
}

export async function createQuestion(payload: CreateQuestionPayload) {
  const id = generateId();
  const { data } = await apiClient.put<ApiResponse<Question>>(`/questions/${id}`, payload);
  return data.data;
}

export async function updateQuestion(id: string, payload: Partial<CreateQuestionPayload>) {
  const { data } = await apiClient.put<ApiResponse<Question>>(`/questions/${id}`, payload);
  return data.data;
}

export async function deleteQuestion(id: string) {
  const { data } = await apiClient.delete<ApiResponse<null>>(`/questions/${id}`);
  return data;
}
