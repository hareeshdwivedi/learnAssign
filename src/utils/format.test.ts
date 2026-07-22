import { describe, expect, it } from 'vitest';
import {
  getInitials,
  getStatusMeta,
  resolveName,
  resolveTaxonomyIds,
  resolveTestMeta,
} from './format';
import type { Subject, SubTopic, Test, Topic } from '../types';

const subjects: Subject[] = [
  { id: 'sub-phy', name: 'Physics', created_at: '', updated_at: '' },
  { id: 'sub-math', name: 'Mathematics', created_at: '', updated_at: '' },
];

const topics: Topic[] = [
  { id: 'top-mech', subject_id: 'sub-phy', name: 'Mechanics', created_at: '', updated_at: '' },
  // "Geometry" intentionally exists under two subjects to test parent-scoping.
  { id: 'top-geo-phy', subject_id: 'sub-phy', name: 'Geometry', created_at: '', updated_at: '' },
  { id: 'top-geo-math', subject_id: 'sub-math', name: 'Geometry', created_at: '', updated_at: '' },
];

const subTopics: SubTopic[] = [
  { id: 'st-newton', topic_id: 'top-mech', name: 'Newton Laws', created_at: '', updated_at: '' },
];

/** Minimal Test factory — only the fields under test are meaningful. */
function makeTest(overrides: Partial<Test>): Test {
  return {
    id: 't1',
    name: 'Sample',
    type: 'chapterwise',
    subject: '',
    topics: [],
    sub_topics: [],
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

describe('getInitials', () => {
  it('returns the first two initials in uppercase', () => {
    expect(getInitials('Vedant Sharma')).toBe('VS');
  });

  it('handles a single-word name', () => {
    expect(getInitials('Admin')).toBe('A');
  });
});

describe('getStatusMeta', () => {
  it('returns the matching status descriptor', () => {
    expect(getStatusMeta('live').label).toBe('Live');
  });

  it('falls back to the first status for unknown/empty values', () => {
    expect(getStatusMeta(null).value).toBe('draft');
  });
});

describe('resolveName', () => {
  it('resolves an id to its display name', () => {
    expect(resolveName('sub-phy', subjects)).toBe('Physics');
  });

  it('returns the original value when no match exists', () => {
    expect(resolveName('unknown', subjects)).toBe('unknown');
  });
});

describe('resolveTestMeta', () => {
  it('maps ids to display names', () => {
    const meta = resolveTestMeta(
      { subject: 'sub-phy', topics: ['top-mech'], sub_topics: ['st-newton'] },
      subjects,
      topics,
      subTopics,
    );
    expect(meta.subjectName).toBe('Physics');
    expect(meta.topicNames).toEqual(['Mechanics']);
    expect(meta.subTopicNames).toEqual(['Newton Laws']);
  });
});

describe('resolveTaxonomyIds', () => {
  it('passes through values already given as ids', () => {
    const result = resolveTaxonomyIds(
      makeTest({ subject: 'sub-phy', topics: ['top-mech'], sub_topics: ['st-newton'] }),
      subjects,
      topics,
      subTopics,
    );
    expect(result).toEqual({
      subjectId: 'sub-phy',
      topicIds: ['top-mech'],
      subTopicIds: ['st-newton'],
    });
  });

  it('resolves display names to ids', () => {
    const result = resolveTaxonomyIds(
      makeTest({ subject: 'Physics', topics: ['Mechanics'], sub_topics: ['Newton Laws'] }),
      subjects,
      topics,
      subTopics,
    );
    expect(result.subjectId).toBe('sub-phy');
    expect(result.topicIds).toEqual(['top-mech']);
    expect(result.subTopicIds).toEqual(['st-newton']);
  });

  it('scopes ambiguous topic names to the selected subject', () => {
    const result = resolveTaxonomyIds(
      makeTest({ subject: 'Mathematics', topics: ['Geometry'], sub_topics: [] }),
      subjects,
      topics,
      subTopics,
    );
    // "Geometry" exists under both subjects; the math-scoped id must win.
    expect(result.topicIds).toEqual(['top-geo-math']);
  });
});
