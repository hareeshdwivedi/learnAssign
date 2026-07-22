import { apiClient } from './client';
import type { ApiResponse, Subject, SubTopic, Topic } from '../types';

export async function fetchSubjects() {
  const { data } = await apiClient.get<ApiResponse<Subject[]>>('/subjects');
  return data.data;
}

export async function fetchTopics() {
  const { data } = await apiClient.get<ApiResponse<Topic[]>>('/topics');
  return data.data;
}

export async function fetchSubTopics() {
  const { data } = await apiClient.get<ApiResponse<SubTopic[]>>('/sub-topics');
  return data.data;
}

export interface Taxonomy {
  subjects: Subject[];
  topics: Topic[];
  subTopics: SubTopic[];
}

/** Fetches the full subject → topic → sub-topic catalog in a single parallel call. */
export async function fetchTaxonomy(): Promise<Taxonomy> {
  const [subjects, topics, subTopics] = await Promise.all([
    fetchSubjects(),
    fetchTopics(),
    fetchSubTopics(),
  ]);
  return { subjects, topics, subTopics };
}
