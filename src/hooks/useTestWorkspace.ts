import { useCallback, useEffect, useMemo, useState } from 'react';
import { fetchTestById } from '../api/tests';
import { fetchQuestionsByIds } from '../api/questions';
import { fetchTaxonomy } from '../api/subjects';
import { getErrorMessage } from '../api/client';
import { resolveTestMeta, type TestMeta } from '../utils/format';
import type { Question, Subject, SubTopic, Test, Topic } from '../types';

export interface TestWorkspace {
  test: Test | null;
  setTest: React.Dispatch<React.SetStateAction<Test | null>>;
  questions: Question[];
  setQuestions: React.Dispatch<React.SetStateAction<Question[]>>;
  subjects: Subject[];
  topics: Topic[];
  subTopics: SubTopic[];
  meta: TestMeta | null;
  loading: boolean;
  loadError: string;
  reload: () => Promise<void>;
}

/**
 * Loads a test together with the taxonomy catalog and its questions, and derives
 * the display-name metadata. Shared by the Questions and Preview screens so the
 * fetch/refresh/error handling lives in one place.
 */
export function useTestWorkspace(id: string | undefined, errorLabel: string): TestWorkspace {
  const [test, setTest] = useState<Test | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [topics, setTopics] = useState<Topic[]>([]);
  const [subTopics, setSubTopics] = useState<SubTopic[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  const reload = useCallback(async () => {
    if (!id) return;
    try {
      setLoading(true);
      setLoadError('');
      const [testData, taxonomy] = await Promise.all([fetchTestById(id), fetchTaxonomy()]);
      const questionData = await fetchQuestionsByIds(testData.questions ?? []);
      setTest(testData);
      setQuestions(questionData);
      setSubjects(taxonomy.subjects);
      setTopics(taxonomy.topics);
      setSubTopics(taxonomy.subTopics);
    } catch (error) {
      setLoadError(getErrorMessage(error, errorLabel));
    } finally {
      setLoading(false);
    }
  }, [id, errorLabel]);

  useEffect(() => {
    void reload();
  }, [reload]);

  const meta = useMemo(
    () => (test ? resolveTestMeta(test, subjects, topics, subTopics) : null),
    [test, subjects, topics, subTopics],
  );

  return {
    test,
    setTest,
    questions,
    setQuestions,
    subjects,
    topics,
    subTopics,
    meta,
    loading,
    loadError,
    reload,
  };
}
