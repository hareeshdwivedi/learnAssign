import type { CreateTestPayload, Subject, SubTopic, Test, TestStatus, Topic } from '../types';
import { resolveTaxonomyIds } from './format';

/** The subject → topic → sub-topic lookup tables needed to resolve names to UUIDs. */
export interface TaxonomyCatalog {
  subjects: Subject[];
  topics: Topic[];
  subTopics: SubTopic[];
}

/** Caller-supplied fields that vary per screen (question set, status, schedule). */
export interface BuildTestPayloadOptions {
  /** Question UUIDs to attach; also drives `total_questions`/`total_marks`. */
  questionIds: string[];
  /** Overrides the persisted status (e.g. `live`/`scheduled` when publishing). */
  status?: TestStatus;
  /** Publish schedule; falls back to the test's existing value. */
  scheduledDate?: string | null;
  /** Availability window; falls back to the test's existing value. */
  expiryDate?: string | null;
}

/**
 * Builds the payload for updating an existing {@link Test}.
 *
 * Centralizes three concerns that the Questions and Preview screens previously
 * duplicated:
 *  1. Resolving subject/topic/sub-topic display names back to the UUIDs the API
 *     requires on write (see {@link resolveTaxonomyIds}).
 *  2. Deriving `total_questions`/`total_marks` from the current question count.
 *  3. Guarding `status` against empty strings and only sending date fields when
 *     they hold a valid ISO string (the API rejects `null`/empty dates).
 *
 * @param test - The test being edited (taxonomy fields may be names or IDs).
 * @param catalog - Lookup tables used to resolve names to UUIDs.
 * @param options - Per-screen values (question set, status, schedule/expiry).
 * @returns A payload safe to send to `PUT /tests/:id`.
 */
export function buildTestUpdatePayload(
  test: Test,
  catalog: TaxonomyCatalog,
  options: BuildTestPayloadOptions,
): CreateTestPayload {
  const { subjectId, topicIds, subTopicIds } = resolveTaxonomyIds(
    test,
    catalog.subjects,
    catalog.topics,
    catalog.subTopics,
  );

  // Fall back to the test's declared count when no questions exist yet, so a
  // draft with zero saved questions doesn't zero out its marks.
  const count = options.questionIds.length || test.total_questions;

  const payload: CreateTestPayload = {
    name: test.name,
    type: test.type,
    subject: subjectId,
    topics: topicIds,
    sub_topics: subTopicIds,
    correct_marks: test.correct_marks,
    wrong_marks: test.wrong_marks,
    unattempt_marks: test.unattempt_marks,
    difficulty: test.difficulty,
    total_time: test.total_time,
    total_questions: count,
    total_marks: test.correct_marks * count,
    questions: options.questionIds,
    // `|| 'draft'` (not `??`) so an empty-string status from the API can't be
    // echoed back as an invalid enum value.
    status: options.status ?? (test.status || 'draft'),
  };

  const scheduled = options.scheduledDate ?? test.scheduled_date;
  const expiry = options.expiryDate ?? test.expiry_date;
  if (scheduled) payload.scheduled_date = scheduled;
  if (expiry) payload.expiry_date = expiry;

  return payload;
}
