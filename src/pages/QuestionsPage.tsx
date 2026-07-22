import { useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Bold,
  ChevronRight,
  Image as ImageIcon,
  Italic,
  Link2,
  List,
  ListOrdered,
  Plus,
  Sigma,
  Trash2,
  Underline,
  type LucideIcon,
} from 'lucide-react';
import { updateTest } from '../api/tests';
import { createQuestion, deleteQuestion, updateQuestion } from '../api/questions';
import { getErrorMessage } from '../api/client';
import { Alert } from '../components/ui/Alert';
import { Breadcrumb } from '../components/ui/Breadcrumb';
import { Button } from '../components/ui/Button';
import { Spinner } from '../components/ui/Spinner';
import { TestLoadErrorState } from '../components/tests/TestLoadErrorState';
import { TestMetaRow } from '../components/tests/TestMetaRow';
import { useTestWorkspace } from '../hooks/useTestWorkspace';
import type { CorrectOption, Question } from '../types';
import { resolveTaxonomyIds } from '../utils/format';
import { buildTestUpdatePayload } from '../utils/testPayload';

const questionSchema = z.object({
  question: z.string().min(5, 'Question must be at least 5 characters'),
  option1: z.string().min(1, 'Option 1 is required'),
  option2: z.string().min(1, 'Option 2 is required'),
  option3: z.string().min(1, 'Option 3 is required'),
  option4: z.string().min(1, 'Option 4 is required'),
  correct_option: z.enum(['option1', 'option2', 'option3', 'option4']),
  explanation: z.string().optional(),
});

type QuestionFormValues = z.infer<typeof questionSchema>;

const OPTION_KEYS: CorrectOption[] = ['option1', 'option2', 'option3', 'option4'];

/**
 * Formatting actions for the question editor toolbar.
 *
 * The editor is a plain `<textarea>`, so formatting is applied as Markdown-style
 * syntax: `wrap` surrounds the current selection, `prefix` is inserted at the
 * start of the current line (for lists).
 */
interface ToolbarAction {
  Icon: LucideIcon;
  label: string;
  wrap?: [string, string];
  prefix?: string;
}

const TOOLBAR: ToolbarAction[] = [
  { Icon: Bold, label: 'Bold', wrap: ['**', '**'] },
  { Icon: Italic, label: 'Italic', wrap: ['*', '*'] },
  { Icon: Underline, label: 'Underline', wrap: ['<u>', '</u>'] },
  { Icon: Link2, label: 'Insert link', wrap: ['[', '](https://)'] },
  { Icon: List, label: 'Bulleted list', prefix: '- ' },
  { Icon: ListOrdered, label: 'Numbered list', prefix: '1. ' },
  { Icon: ImageIcon, label: 'Insert image', wrap: ['![', '](https://)'] },
  { Icon: Sigma, label: 'Insert formula', wrap: ['$', '$'] },
];

export function QuestionsPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const {
    test,
    questions,
    setQuestions,
    subjects,
    topics,
    subTopics,
    meta: testMeta,
    loading,
    loadError,
    reload,
  } = useTestWorkspace(id, 'Failed to load questions.');

  const [saving, setSaving] = useState(false);
  const [apiError, setApiError] = useState('');
  const [activeId, setActiveId] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors },
  } = useForm<QuestionFormValues>({
    resolver: zodResolver(questionSchema),
    defaultValues: {
      question: '',
      option1: '',
      option2: '',
      option3: '',
      option4: '',
      correct_option: 'option1',
      explanation: '',
    },
  });

  const correctOption = watch('correct_option');

  // RHF owns the textarea via `register`, but we also need direct DOM access to
  // read/replace the current selection when applying toolbar formatting.
  const questionField = register('question');
  const questionRef = useRef<HTMLTextAreaElement | null>(null);

  const applyFormat = (action: ToolbarAction) => {
    const el = questionRef.current;
    if (!el) return;
    const { selectionStart, selectionEnd, value } = el;
    const selected = value.slice(selectionStart, selectionEnd);

    let nextValue: string;
    let caret: number;
    if (action.wrap) {
      const [before, after] = action.wrap;
      nextValue =
        value.slice(0, selectionStart) + before + selected + after + value.slice(selectionEnd);
      caret = selectionStart + before.length + selected.length;
    } else if (action.prefix) {
      // Insert the marker at the start of the line the caret sits on.
      const lineStart = value.lastIndexOf('\n', selectionStart - 1) + 1;
      nextValue = value.slice(0, lineStart) + action.prefix + value.slice(lineStart);
      caret = selectionEnd + action.prefix.length;
    } else {
      return;
    }

    setValue('question', nextValue, { shouldValidate: true, shouldDirty: true });
    // Restore focus and place the caret after the inserted text on next paint.
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(caret, caret);
    });
  };

  const blankForm = () => ({
    question: '',
    option1: '',
    option2: '',
    option3: '',
    option4: '',
    correct_option: 'option1' as CorrectOption,
    explanation: '',
  });

  const startNew = () => {
    setActiveId(null);
    reset(blankForm());
  };

  const selectQuestion = (question: Question) => {
    setActiveId(question.id);
    reset({
      question: question.question,
      option1: question.option1,
      option2: question.option2,
      option3: question.option3,
      option4: question.option4,
      correct_option: question.correct_option ?? 'option1',
      explanation: question.explanation ?? '',
    });
  };

  // Persists the test's question list (and derived totals) after each add/edit/
  // delete so the dashboard and preview stay in sync. Status and schedule dates
  // are preserved via the shared payload builder.
  const syncTest = async (questionList: Question[]) => {
    if (!id || !test) return;
    await updateTest(
      id,
      buildTestUpdatePayload(
        test,
        { subjects, topics, subTopics },
        { questionIds: questionList.map((question) => question.id) },
      ),
    );
  };

  const onSubmit = async (values: QuestionFormValues) => {
    if (!id || !test || !testMeta) return;
    try {
      setSaving(true);
      setApiError('');
      // The API returns taxonomy as display names on read but requires UUIDs on
      // write, so resolve subject/topic/sub-topic to IDs before saving.
      const { subjectId, topicIds, subTopicIds } = resolveTaxonomyIds(
        test,
        subjects,
        topics,
        subTopics,
      );
      const payload = {
        type: 'mcq' as const,
        ...values,
        explanation: values.explanation ?? '',
        difficulty: test.difficulty,
        test_id: id,
        subject: subjectId,
        topic: topicIds[0] ?? '',
        sub_topic: subTopicIds[0] ?? '',
      };

      const saved = activeId
        ? await updateQuestion(activeId, payload)
        : await createQuestion(payload);

      const nextList = activeId
        ? questions.map((question) =>
            question.id === activeId ? { ...question, ...saved } : question,
          )
        : [...questions, saved];

      await syncTest(nextList);
      setQuestions(nextList);
      startNew();
    } catch (error) {
      setApiError(getErrorMessage(error, 'Failed to save question.'));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (questionId: string) => {
    if (!id || !window.confirm('Delete this question?')) return;
    try {
      setApiError('');
      await deleteQuestion(questionId);
      const nextList = questions.filter((question) => question.id !== questionId);
      await syncTest(nextList);
      setQuestions(nextList);
      if (activeId === questionId) startNew();
    } catch (error) {
      setApiError(getErrorMessage(error, 'Failed to delete question.'));
    }
  };

  if (loading) return <Spinner fullScreen label="Loading questions..." />;

  if (!test || !testMeta) {
    return <TestLoadErrorState loadError={loadError} onRetry={() => void reload()} />;
  }

  const currentNumber = activeId
    ? questions.findIndex((question) => question.id === activeId) + 1
    : questions.length + 1;

  return (
    <div className="mx-auto max-w-6xl space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Breadcrumb
          items={[{ label: 'Test Creation' }, { label: 'Create Test' }, { label: test.type }]}
        />
        <Button onClick={() => navigate(`/tests/${id}/preview`)}>Publish</Button>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-lg bg-slate-900 px-3 py-1 text-xs font-semibold text-white">
              {test.name}
            </span>
            <span className="rounded-md bg-emerald-50 px-2 py-1 text-xs font-medium capitalize text-emerald-700">
              {test.difficulty}
            </span>
          </div>
          <div className="flex flex-wrap gap-2 text-xs text-slate-500">
            <span className="rounded-md border border-slate-200 px-2.5 py-1">
              {test.total_time} Min
            </span>
            <span className="rounded-md border border-slate-200 px-2.5 py-1">
              {questions.length}/{test.total_questions} Q's
            </span>
            <span className="rounded-md border border-slate-200 px-2.5 py-1">
              {test.total_marks} Marks
            </span>
          </div>
        </div>
        <div className="mt-4 grid gap-2 text-sm sm:grid-cols-3">
          <TestMetaRow label="Subject" values={[testMeta.subjectName]} plain />
          <TestMetaRow label="Topic" values={testMeta.topicNames} />
          <TestMetaRow label="Sub Topic" values={testMeta.subTopicNames} />
        </div>
      </div>

      {apiError && <Alert variant="error">{apiError}</Alert>}

      <div className="grid gap-5 lg:grid-cols-[220px_1fr]">
        <aside className="rounded-2xl border border-slate-200 bg-white p-4">
          <p className="text-sm font-semibold text-slate-800">Question Creation</p>
          <p className="mt-1 text-xs text-slate-400">Total Questions : {test.total_questions}</p>
          <div className="mt-4 space-y-2">
            {questions.map((question, index) => (
              <button
                key={question.id}
                type="button"
                onClick={() => selectQuestion(question)}
                className={`flex w-full items-center justify-between rounded-lg border px-3 py-2 text-sm transition ${
                  activeId === question.id
                    ? 'border-brand-300 bg-brand-50 text-brand-700'
                    : 'border-emerald-200 bg-emerald-50/60 text-slate-700 hover:border-slate-300'
                }`}
              >
                Question {index + 1}
                <ChevronRight className="h-4 w-4 opacity-60" />
              </button>
            ))}
            <button
              type="button"
              onClick={startNew}
              className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-dashed border-slate-300 px-3 py-2 text-sm font-medium text-slate-500 transition hover:border-brand-300 hover:text-brand-600"
            >
              <Plus className="h-4 w-4" />
              Add Question
            </button>
          </div>
        </aside>

        <form
          onSubmit={handleSubmit(onSubmit)}
          className="rounded-2xl border border-slate-200 bg-white p-6"
        >
          <div className="flex items-center justify-between">
            <h3 className="text-base font-semibold text-slate-900">
              Question {currentNumber}
              <span className="text-brand-500">/{test.total_questions}</span>
            </h3>
            {activeId && (
              <button
                type="button"
                onClick={() => handleDelete(activeId)}
                className="flex items-center gap-1.5 text-sm font-medium text-red-500 hover:text-red-600"
              >
                <Trash2 className="h-4 w-4" />
                Delete
              </button>
            )}
          </div>

          <div className="mt-4 rounded-xl border border-slate-200">
            <div className="flex flex-wrap items-center gap-1 border-b border-slate-200 px-3 py-2 text-slate-400">
              {TOOLBAR.map((action) => (
                <button
                  key={action.label}
                  type="button"
                  onClick={() => applyFormat(action)}
                  title={action.label}
                  aria-label={action.label}
                  className="rounded p-1.5 hover:bg-slate-100 hover:text-slate-600"
                >
                  <action.Icon className="h-4 w-4" />
                </button>
              ))}
            </div>
            <textarea
              placeholder="Type here"
              className="min-h-32 w-full resize-none rounded-b-xl px-4 py-3 text-sm text-slate-900 outline-none"
              {...questionField}
              ref={(el) => {
                questionField.ref(el);
                questionRef.current = el;
              }}
            />
          </div>
          {errors.question && (
            <p className="mt-1 text-sm text-red-600">{errors.question.message}</p>
          )}

          <p className="mt-6 text-sm font-semibold text-slate-800">Type the options below</p>
          <div className="mt-3 space-y-3">
            {OPTION_KEYS.map((optionKey, index) => (
              <div key={optionKey} className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setValue('correct_option', optionKey)}
                  className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition ${
                    correctOption === optionKey ? 'border-brand-600' : 'border-slate-300'
                  }`}
                  aria-label={`Mark option ${index + 1} correct`}
                >
                  {correctOption === optionKey && (
                    <span className="h-2.5 w-2.5 rounded-full bg-brand-600" />
                  )}
                </button>
                <input
                  placeholder="Type Option here"
                  className="h-11 w-full rounded-xl border border-slate-200 px-4 text-sm text-slate-900 shadow-sm outline-none focus:border-brand-500 focus:ring-4 focus:ring-brand-100"
                  {...register(optionKey)}
                />
              </div>
            ))}
          </div>
          {(errors.option1 || errors.option2 || errors.option3 || errors.option4) && (
            <p className="mt-2 text-sm text-red-600">All four options are required.</p>
          )}
          <p className="mt-2 text-xs text-slate-400">
            Select the radio button next to the correct option.
          </p>

          <p className="mt-6 text-sm font-semibold text-slate-800">Add Solution</p>
          <textarea
            placeholder="Type here"
            className="mt-3 min-h-24 w-full resize-none rounded-xl border border-slate-200 px-4 py-3 text-sm text-slate-900 shadow-sm outline-none focus:border-brand-500 focus:ring-4 focus:ring-brand-100"
            {...register('explanation')}
          />

          <div className="mt-6 flex justify-end gap-3 border-t border-slate-100 pt-6">
            <Button type="button" variant="outline" onClick={startNew}>
              {activeId ? 'Cancel' : 'Clear'}
            </Button>
            <Button type="submit" loading={saving}>
              {activeId ? 'Update Question' : 'Save Question'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
