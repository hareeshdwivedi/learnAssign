import { describe, expect, it } from 'vitest';
import { buildTestUpdatePayload, type TaxonomyCatalog } from './testPayload';
import type { Subject, SubTopic, Test, Topic } from '../types';

const subjects: Subject[] = [{ id: 'sub-phy', name: 'Physics', created_at: '', updated_at: '' }];
const topics: Topic[] = [
  { id: 'top-mech', subject_id: 'sub-phy', name: 'Mechanics', created_at: '', updated_at: '' },
];
const subTopics: SubTopic[] = [
  { id: 'st-newton', topic_id: 'top-mech', name: 'Newton Laws', created_at: '', updated_at: '' },
];
const catalog: TaxonomyCatalog = { subjects, topics, subTopics };

function makeTest(overrides: Partial<Test> = {}): Test {
  return {
    id: 't1',
    name: 'Physics Test',
    type: 'chapterwise',
    subject: 'Physics',
    topics: ['Mechanics'],
    sub_topics: ['Newton Laws'],
    questions: null,
    correct_marks: 4,
    unattempt_marks: 0,
    wrong_marks: -1,
    difficulty: 'easy',
    total_marks: 0,
    total_time: 60,
    total_questions: 10,
    slot: null,
    hidden_from_moderator: null,
    created_by: 1,
    created_at: '',
    updated_by: null,
    updated_at: null,
    paragraph_question: null,
    status: 'draft',
    scheduled_date: null,
    expiry_date: null,
    ...overrides,
  };
}

describe('buildTestUpdatePayload', () => {
  it('resolves taxonomy names to ids', () => {
    const payload = buildTestUpdatePayload(makeTest(), catalog, {
      questionIds: ['q1', 'q2'],
    });
    expect(payload.subject).toBe('sub-phy');
    expect(payload.topics).toEqual(['top-mech']);
    expect(payload.sub_topics).toEqual(['st-newton']);
  });

  it('derives total_questions and total_marks from the question count', () => {
    const payload = buildTestUpdatePayload(makeTest({ correct_marks: 5 }), catalog, {
      questionIds: ['q1', 'q2', 'q3'],
    });
    expect(payload.total_questions).toBe(3);
    expect(payload.total_marks).toBe(15);
  });

  it('falls back to the declared count when no questions are supplied', () => {
    const payload = buildTestUpdatePayload(
      makeTest({ total_questions: 10, correct_marks: 4 }),
      catalog,
      {
        questionIds: [],
      },
    );
    expect(payload.total_questions).toBe(10);
    expect(payload.total_marks).toBe(40);
  });

  it('coerces an empty-string status to draft', () => {
    const payload = buildTestUpdatePayload(makeTest({ status: '' }), catalog, {
      questionIds: ['q1'],
    });
    expect(payload.status).toBe('draft');
  });

  it('lets an explicit status override the persisted one', () => {
    const payload = buildTestUpdatePayload(makeTest({ status: 'draft' }), catalog, {
      questionIds: ['q1'],
      status: 'live',
    });
    expect(payload.status).toBe('live');
  });

  it('omits date fields when neither override nor existing value is present', () => {
    const payload = buildTestUpdatePayload(makeTest(), catalog, { questionIds: ['q1'] });
    expect(payload.scheduled_date).toBeUndefined();
    expect(payload.expiry_date).toBeUndefined();
  });

  it('preserves existing dates and applies overrides', () => {
    const payload = buildTestUpdatePayload(
      makeTest({ scheduled_date: '2026-01-01T00:00:00.000Z' }),
      catalog,
      {
        questionIds: ['q1'],
        expiryDate: '2026-02-01T00:00:00.000Z',
      },
    );
    expect(payload.scheduled_date).toBe('2026-01-01T00:00:00.000Z');
    expect(payload.expiry_date).toBe('2026-02-01T00:00:00.000Z');
  });
});
