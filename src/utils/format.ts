import type { SubTopic, Subject, Test, TestStatus, Topic } from '../types';
import { TEST_STATUSES } from './constants';

export function formatDate(dateString: string | null | undefined): string {
  if (!dateString) return '—';
  return new Date(dateString).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function formatDateTime(dateString: string | null | undefined): string {
  if (!dateString) return '—';
  return new Date(dateString).toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function getStatusMeta(status: TestStatus | null | undefined) {
  return TEST_STATUSES.find((item) => item.value === status) ?? TEST_STATUSES[0];
}

export function getInitials(name: string): string {
  return name
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
}

export function generateId(): string {
  return crypto.randomUUID();
}

export function resolveName(value: string, lookup: Array<{ id: string; name: string }>): string {
  return lookup.find((item) => item.id === value)?.name ?? value;
}

export interface TestMeta {
  subjectName: string;
  topicNames: string[];
  subTopicNames: string[];
}

/**
 * Resolves a test's subject/topic/sub-topic values to their display names.
 * Mirrors {@link resolveTaxonomyIds} but for the read direction (IDs → names).
 */
export function resolveTestMeta(
  test: Pick<Test, 'subject' | 'topics' | 'sub_topics'>,
  subjects: Subject[],
  topics: Topic[],
  subTopics: SubTopic[],
): TestMeta {
  return {
    subjectName: resolveName(test.subject, subjects),
    topicNames: test.topics.map((topicId) => resolveName(topicId, topics)),
    subTopicNames: test.sub_topics.map((subTopicId) => resolveName(subTopicId, subTopics)),
  };
}

/**
 * Resolves a test's subject/topic/sub-topic values to their UUIDs.
 *
 * The API returns these as display names on read but requires UUIDs on write.
 * Taxonomy names are not globally unique (e.g. "Geometry" exists under multiple
 * subjects), so resolution is scoped by the parent (topics by subject, sub-topics
 * by topic) to guarantee the correct record is chosen. Values already given as IDs
 * pass through unchanged; unresolved values are returned as-is.
 */
export function resolveTaxonomyIds(
  test: Pick<Test, 'subject' | 'topics' | 'sub_topics'>,
  subjects: Subject[],
  topics: Topic[],
  subTopics: SubTopic[],
): { subjectId: string; topicIds: string[]; subTopicIds: string[] } {
  const subjectId =
    subjects.find((subject) => subject.id === test.subject || subject.name === test.subject)?.id ??
    test.subject;

  const topicIds = test.topics.map((value) => {
    const scoped = topics.filter((topic) => topic.subject_id === subjectId);
    const match =
      scoped.find((topic) => topic.id === value || topic.name === value) ??
      topics.find((topic) => topic.id === value || topic.name === value);
    return match?.id ?? value;
  });

  const subTopicIds = test.sub_topics.map((value) => {
    const scoped = subTopics.filter((subTopic) => topicIds.includes(subTopic.topic_id));
    const match =
      scoped.find((subTopic) => subTopic.id === value || subTopic.name === value) ??
      subTopics.find((subTopic) => subTopic.id === value || subTopic.name === value);
    return match?.id ?? value;
  });

  return { subjectId, topicIds, subTopicIds };
}
