import { useEffect, useMemo, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useNavigate, useParams } from 'react-router-dom';
import { createTest, fetchTestById, updateTest } from '../api/tests';
import { fetchTaxonomy } from '../api/subjects';
import { getErrorMessage } from '../api/client';
import { resolveTaxonomyIds } from '../utils/format';
import { Alert } from '../components/ui/Alert';
import { Breadcrumb } from '../components/ui/Breadcrumb';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Input } from '../components/ui/Input';
import { MultiSelect } from '../components/ui/MultiSelect';
import { RadioGroup } from '../components/ui/RadioGroup';
import { Select } from '../components/ui/Select';
import { Stepper } from '../components/ui/Stepper';
import { Tabs } from '../components/ui/Tabs';
import { Spinner } from '../components/ui/Spinner';
import type { CreateTestPayload, Subject, SubTopic, Test, Topic } from '../types';

const testSchema = z.object({
  name: z.string().min(3, 'Test name must be at least 3 characters'),
  type: z.enum(['chapterwise', 'pyq', 'mock']),
  subject: z.string().min(1, 'Subject is required'),
  topics: z.array(z.string()).min(1, 'Select at least one topic'),
  sub_topics: z.array(z.string()).min(1, 'Select at least one sub-topic'),
  correct_marks: z.number().min(0),
  wrong_marks: z.number(),
  unattempt_marks: z.number(),
  difficulty: z.enum(['easy', 'medium', 'hard']),
  total_marks: z.number().min(0),
  total_time: z.number().min(1, 'Duration must be at least 1 minute'),
  total_questions: z.number().min(1, 'At least 1 question required'),
});

type TestFormValues = z.infer<typeof testSchema>;

const TYPE_TABS = [
  { value: 'chapterwise', label: 'Chapterwise' },
  { value: 'pyq', label: 'PYQ' },
  { value: 'mock', label: 'Mock Test' },
];

const DIFFICULTY_OPTIONS = [
  { value: 'easy', label: 'Easy' },
  { value: 'medium', label: 'Medium' },
  { value: 'hard', label: 'Difficult' },
];

const typeLabel = (type: string) =>
  TYPE_TABS.find((tab) => tab.value === type)?.label ?? 'Chapter Wise';

export function TestFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEditing = Boolean(id);

  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [topics, setTopics] = useState<Topic[]>([]);
  const [subTopics, setSubTopics] = useState<SubTopic[]>([]);
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState('');
  const [existingTest, setExistingTest] = useState<Test | null>(null);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    control,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<TestFormValues>({
    resolver: zodResolver(testSchema),
    defaultValues: {
      name: '',
      type: 'chapterwise',
      subject: '',
      topics: [],
      sub_topics: [],
      correct_marks: 5,
      wrong_marks: -1,
      unattempt_marks: 0,
      difficulty: 'easy',
      total_marks: 0,
      total_time: 60,
      total_questions: 1,
    },
  });

  const selectedType = watch('type');
  const selectedSubject = watch('subject');
  const selectedTopics = watch('topics');

  const filteredTopics = useMemo(
    () => topics.filter((topic) => topic.subject_id === selectedSubject),
    [topics, selectedSubject],
  );

  const filteredSubTopics = useMemo(
    () => subTopics.filter((subTopic) => selectedTopics.includes(subTopic.topic_id)),
    [subTopics, selectedTopics],
  );

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        const {
          subjects: subjectsData,
          topics: topicsData,
          subTopics: subTopicsData,
        } = await fetchTaxonomy();
        setSubjects(subjectsData);
        setTopics(topicsData);
        setSubTopics(subTopicsData);

        if (id) {
          const test = await fetchTestById(id);
          setExistingTest(test);

          const { subjectId, topicIds, subTopicIds } = resolveTaxonomyIds(
            test,
            subjectsData,
            topicsData,
            subTopicsData,
          );

          reset({
            name: test.name,
            type: test.type,
            subject: subjectId,
            topics: topicIds,
            sub_topics: subTopicIds,
            correct_marks: test.correct_marks,
            wrong_marks: test.wrong_marks,
            unattempt_marks: test.unattempt_marks,
            difficulty: test.difficulty,
            total_marks: test.total_marks,
            total_time: test.total_time,
            total_questions: test.total_questions,
          });
        }
      } catch (error) {
        setApiError(getErrorMessage(error, 'Failed to load test details.'));
      } finally {
        setLoading(false);
      }
    };

    void load();
  }, [id, reset]);

  const onSubmit = async (values: TestFormValues) => {
    try {
      setApiError('');
      // `|| 'draft'` (not `??`) so an empty-string status from the API can't be
      // sent back as an invalid enum value.
      const payload: CreateTestPayload = {
        ...values,
        status: existingTest?.status || 'draft',
        total_marks: values.total_marks || values.correct_marks * values.total_questions,
      };
      // Preserve any existing schedule/expiry so editing a live/scheduled test
      // keeps satisfying the backend's date validation. Never send null/empty.
      if (existingTest?.scheduled_date) payload.scheduled_date = existingTest.scheduled_date;
      if (existingTest?.expiry_date) payload.expiry_date = existingTest.expiry_date;

      const savedTest =
        isEditing && id
          ? await updateTest(id, payload)
          : await createTest({ ...payload, status: 'draft' });

      navigate(`/tests/${savedTest.id}/questions`);
    } catch (error) {
      setApiError(getErrorMessage(error, 'Failed to save test.'));
    }
  };

  if (loading) {
    return <Spinner fullScreen label="Loading test form..." />;
  }

  return (
    <div className="mx-auto max-w-5xl">
      <Breadcrumb
        className="mb-5"
        items={[
          { label: 'Test Creation' },
          { label: isEditing ? 'Edit Test' : 'Create Test' },
          { label: typeLabel(selectedType) },
        ]}
      />

      <Card padding="lg">
        <Tabs
          tabs={TYPE_TABS}
          value={selectedType}
          onChange={(value) => setValue('type', value as TestFormValues['type'])}
          className="mb-8"
        />

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
          <div className="grid gap-6 md:grid-cols-2">
            <Controller
              control={control}
              name="subject"
              render={({ field }) => (
                <Select
                  label="Subject"
                  placeholder="Choose from Drop-down"
                  options={subjects.map((subject) => ({ value: subject.id, label: subject.name }))}
                  error={errors.subject?.message}
                  value={field.value}
                  onChange={(event) => {
                    field.onChange(event.target.value);
                    setValue('topics', []);
                    setValue('sub_topics', []);
                  }}
                />
              )}
            />
            <Input
              label="Name of Test"
              placeholder="Enter Name of Test"
              error={errors.name?.message}
              {...register('name')}
            />

            <Controller
              control={control}
              name="topics"
              render={({ field }) => (
                <MultiSelect
                  label="Topic"
                  options={filteredTopics}
                  value={field.value}
                  onChange={(next) => {
                    field.onChange(next);
                    setValue('sub_topics', []);
                  }}
                  error={errors.topics?.message}
                  disabled={!selectedSubject}
                  emptyText="Select a subject first"
                />
              )}
            />
            <Controller
              control={control}
              name="sub_topics"
              render={({ field }) => (
                <MultiSelect
                  label="Sub Topic"
                  options={filteredSubTopics}
                  value={field.value}
                  onChange={field.onChange}
                  error={errors.sub_topics?.message}
                  disabled={selectedTopics.length === 0}
                  emptyText="Select a topic first"
                />
              )}
            />

            <Input
              label="Duration (Minutes)"
              type="number"
              min={1}
              placeholder="Enter the time"
              error={errors.total_time?.message}
              {...register('total_time', { valueAsNumber: true })}
            />
            <Controller
              control={control}
              name="difficulty"
              render={({ field }) => (
                <RadioGroup
                  label="Test Difficulty Level"
                  options={DIFFICULTY_OPTIONS}
                  value={field.value}
                  onChange={field.onChange}
                  className="pt-2.5"
                />
              )}
            />
          </div>

          <div>
            <h3 className="mb-4 text-sm font-semibold text-slate-800">Marking Scheme:</h3>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
              <Controller
                control={control}
                name="wrong_marks"
                render={({ field }) => (
                  <Stepper label="Wrong Answer" value={field.value} onChange={field.onChange} />
                )}
              />
              <Controller
                control={control}
                name="unattempt_marks"
                render={({ field }) => (
                  <Stepper label="Unattempted" value={field.value} onChange={field.onChange} />
                )}
              />
              <Controller
                control={control}
                name="correct_marks"
                render={({ field }) => (
                  <Stepper
                    label="Correct Answer"
                    value={field.value}
                    onChange={field.onChange}
                    min={0}
                  />
                )}
              />
              <Controller
                control={control}
                name="total_questions"
                render={({ field }) => (
                  <Input
                    label="No of Questions"
                    type="number"
                    min={1}
                    placeholder="Ex 250"
                    value={Number.isNaN(field.value) ? '' : field.value}
                    onChange={(event) => field.onChange(Number(event.target.value))}
                    error={errors.total_questions?.message}
                  />
                )}
              />
              <Controller
                control={control}
                name="total_marks"
                render={({ field }) => (
                  <Input
                    label="Total Marks"
                    type="number"
                    min={0}
                    placeholder="Ex 250 Marks"
                    value={Number.isNaN(field.value) ? '' : field.value}
                    onChange={(event) => field.onChange(Number(event.target.value))}
                  />
                )}
              />
            </div>
          </div>

          {apiError && <Alert variant="error">{apiError}</Alert>}

          <div className="flex justify-end gap-3 border-t border-slate-100 pt-6">
            <Button type="button" variant="outline" onClick={() => navigate('/dashboard')}>
              Cancel
            </Button>
            <Button type="submit" loading={isSubmitting}>
              Next
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
