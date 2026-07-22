import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { CheckCircle2, Pencil } from 'lucide-react';
import { updateTest } from '../api/tests';
import { getErrorMessage } from '../api/client';
import { Alert } from '../components/ui/Alert';
import { Breadcrumb } from '../components/ui/Breadcrumb';
import { Button } from '../components/ui/Button';
import { Spinner } from '../components/ui/Spinner';
import { Tabs } from '../components/ui/Tabs';
import { TestLoadErrorState } from '../components/tests/TestLoadErrorState';
import { TestMetaRow } from '../components/tests/TestMetaRow';
import { useTestWorkspace } from '../hooks/useTestWorkspace';
import type { CreateTestPayload, TestStatus } from '../types';
import { buildTestUpdatePayload } from '../utils/testPayload';

const LIVE_UNTIL = [
  { value: 'always', label: 'Always Available' },
  { value: '1w', label: '1 Week' },
  { value: '2w', label: '2 Weeks' },
  { value: '3w', label: '3 Weeks' },
  { value: '1m', label: '1 Month' },
  { value: 'custom', label: 'Custom Duration' },
];

const DAYS: Record<string, number> = { '1w': 7, '2w': 14, '3w': 21, '1m': 30 };

export function PreviewPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const {
    test,
    setTest,
    questions,
    subjects,
    topics,
    subTopics,
    meta,
    loading,
    loadError,
    reload,
  } = useTestWorkspace(id, 'Failed to load preview.');

  const [submitting, setSubmitting] = useState(false);
  const [apiError, setApiError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const [publishMode, setPublishMode] = useState('now');
  const [scheduleDate, setScheduleDate] = useState('');
  const [scheduleTime, setScheduleTime] = useState('');
  const [liveUntil, setLiveUntil] = useState('always');
  const [customEndDate, setCustomEndDate] = useState('');

  // Translates the publish-form UI state (schedule + "live until" window) into an
  // update payload. Taxonomy resolution and totals live in the shared builder.
  const buildPayload = (status: TestStatus): CreateTestPayload | null => {
    if (!test) return null;

    let expiry: string | null = null;
    if (liveUntil === 'custom' && customEndDate) {
      expiry = new Date(customEndDate).toISOString();
    } else if (DAYS[liveUntil]) {
      const base = new Date();
      base.setDate(base.getDate() + DAYS[liveUntil]);
      expiry = base.toISOString();
    }

    const scheduled =
      status === 'scheduled' && scheduleDate
        ? new Date(`${scheduleDate}T${scheduleTime || '00:00'}`).toISOString()
        : null;

    return buildTestUpdatePayload(
      test,
      { subjects, topics, subTopics },
      {
        questionIds: questions.map((question) => question.id),
        status,
        scheduledDate: scheduled,
        expiryDate: expiry,
      },
    );
  };

  const handleConfirm = async () => {
    if (!id || !test) return;
    if (questions.length === 0) {
      setApiError('Add at least one question before publishing.');
      return;
    }
    if (publishMode === 'schedule' && !scheduleDate) {
      setApiError('Please select a date to schedule the test.');
      return;
    }
    if (liveUntil === 'custom' && !customEndDate) {
      setApiError('Please select an end date for the custom duration.');
      return;
    }

    try {
      setSubmitting(true);
      setApiError('');
      const status: TestStatus = publishMode === 'schedule' ? 'scheduled' : 'live';
      const payload = buildPayload(status);
      if (!payload) return;
      const updated = await updateTest(id, payload);
      setTest(updated);
      setSuccessMessage(
        status === 'scheduled'
          ? 'Test scheduled successfully.'
          : 'Test published successfully and is now live.',
      );
    } catch (error) {
      setApiError(getErrorMessage(error, 'Failed to publish test.'));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <Spinner fullScreen label="Loading preview..." />;

  if (!test || !meta) {
    return <TestLoadErrorState loadError={loadError} onRetry={() => void reload()} />;
  }

  const allDone = questions.length >= test.total_questions;

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <Breadcrumb items={[{ label: 'Test Creation' }, { label: 'Publish' }]} />

      <div className="rounded-2xl border border-slate-200 bg-white p-6">
        <div className="flex items-center gap-3">
          <h2 className="text-lg font-bold text-slate-900">Test created</h2>
          <span
            className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium ${
              allDone ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'
            }`}
          >
            <CheckCircle2 className="h-3.5 w-3.5" />
            {questions.length}/{test.total_questions} Questions {allDone ? 'done' : 'added'}
          </span>
        </div>

        <div className="mt-5 rounded-xl border border-slate-200 p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-lg bg-slate-900 px-3 py-1 text-xs font-semibold text-white capitalize">
                {test.type}
              </span>
              <span className="font-semibold text-slate-800">{test.name}</span>
              <span className="rounded-md bg-emerald-50 px-2 py-0.5 text-xs font-medium capitalize text-emerald-700">
                {test.difficulty}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <div className="flex flex-wrap gap-2 text-xs text-slate-500">
                <span className="rounded-md border border-slate-200 px-2.5 py-1">
                  {test.total_time} Min
                </span>
                <span className="rounded-md border border-slate-200 px-2.5 py-1">
                  {questions.length} Q's
                </span>
                <span className="rounded-md border border-slate-200 px-2.5 py-1">
                  {test.total_marks} Marks
                </span>
              </div>
              <button
                type="button"
                onClick={() => navigate(`/tests/${id}/edit`)}
                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-brand-600"
                aria-label="Edit test"
              >
                <Pencil className="h-4 w-4" />
              </button>
            </div>
          </div>
          <div className="mt-3 grid gap-2 text-sm sm:grid-cols-3">
            <TestMetaRow label="Subject" values={[meta.subjectName]} plain />
            <TestMetaRow label="Topic" values={meta.topicNames} />
            <TestMetaRow label="Sub Topic" values={meta.subTopicNames} />
          </div>
        </div>

        <div className="mt-6">
          <Tabs
            tabs={[
              { value: 'now', label: 'Publish Now' },
              { value: 'schedule', label: 'Schedule Publish' },
            ]}
            value={publishMode}
            onChange={setPublishMode}
          />
        </div>

        {publishMode === 'schedule' && (
          <div className="mt-5">
            <p className="mb-2 text-sm font-semibold text-slate-800">Select Date and Time</p>
            <div className="grid gap-4 sm:grid-cols-2">
              <input
                type="date"
                value={scheduleDate}
                onChange={(event) => setScheduleDate(event.target.value)}
                className="h-11 rounded-xl border border-slate-200 px-4 text-sm text-slate-900 shadow-sm outline-none focus:border-brand-500 focus:ring-4 focus:ring-brand-100"
              />
              <input
                type="time"
                value={scheduleTime}
                onChange={(event) => setScheduleTime(event.target.value)}
                className="h-11 rounded-xl border border-slate-200 px-4 text-sm text-slate-900 shadow-sm outline-none focus:border-brand-500 focus:ring-4 focus:ring-brand-100"
              />
            </div>
          </div>
        )}

        <div className="mt-6">
          <p className="text-sm font-semibold text-slate-800">Live Until</p>
          <p className="mt-1 text-xs text-slate-400">
            Choose how long this test should remain available on the platform.
          </p>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            {LIVE_UNTIL.map((option) => (
              <label key={option.value} className="flex items-center gap-2 text-sm text-slate-700">
                <span
                  className={`flex h-4 w-4 items-center justify-center rounded-full border ${
                    liveUntil === option.value ? 'border-brand-600' : 'border-slate-300'
                  }`}
                >
                  {liveUntil === option.value && (
                    <span className="h-2 w-2 rounded-full bg-brand-600" />
                  )}
                </span>
                <input
                  type="radio"
                  className="sr-only"
                  checked={liveUntil === option.value}
                  onChange={() => setLiveUntil(option.value)}
                />
                {option.label}
              </label>
            ))}
          </div>
          {liveUntil === 'custom' && (
            <input
              type="date"
              value={customEndDate}
              onChange={(event) => setCustomEndDate(event.target.value)}
              className="mt-3 h-11 w-full rounded-xl border border-slate-200 px-4 text-sm text-slate-900 shadow-sm outline-none focus:border-brand-500 focus:ring-4 focus:ring-brand-100 sm:w-1/2"
            />
          )}
        </div>

        {apiError && (
          <Alert variant="error" className="mt-5">
            {apiError}
          </Alert>
        )}
        {successMessage && (
          <Alert variant="success" icon className="mt-5">
            {successMessage}
          </Alert>
        )}

        <div className="mt-6 flex justify-end gap-3 border-t border-slate-100 pt-6">
          {successMessage ? (
            <Button onClick={() => navigate('/dashboard')}>Go to Dashboard</Button>
          ) : (
            <>
              <Button variant="outline" onClick={() => navigate(`/tests/${id}/questions`)}>
                Cancel
              </Button>
              <Button onClick={handleConfirm} loading={submitting}>
                {publishMode === 'schedule' ? 'Schedule' : 'Confirm'}
              </Button>
            </>
          )}
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6">
        <h3 className="mb-4 text-base font-semibold text-slate-900">Question Preview</h3>
        {questions.length === 0 ? (
          <p className="text-sm text-slate-400">No questions added yet.</p>
        ) : (
          <div className="space-y-4">
            {questions.map((question, index) => (
              <div key={question.id} className="rounded-xl border border-slate-200 p-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-brand-600">
                  Q{index + 1}
                </p>
                <h4 className="mt-1.5 font-medium text-slate-900">{question.question}</h4>
                <div className="mt-3 grid gap-2 sm:grid-cols-2">
                  {(['option1', 'option2', 'option3', 'option4'] as const).map((key, optIndex) => (
                    <div
                      key={key}
                      className={`rounded-lg border px-3 py-2 text-sm ${
                        question.correct_option === key
                          ? 'border-emerald-200 bg-emerald-50 font-medium text-emerald-800'
                          : 'border-slate-200 text-slate-700'
                      }`}
                    >
                      {String.fromCharCode(65 + optIndex)}. {question[key]}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
