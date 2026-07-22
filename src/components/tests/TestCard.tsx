import { Link } from 'react-router-dom';
import { ArrowRight, Calendar, Clock3, FileQuestion, Pencil, Trash2 } from 'lucide-react';
import type { Subject, Test, Topic } from '../../types';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import { formatDateTime, resolveName } from '../../utils/format';

interface TestCardProps {
  test: Test;
  subjects: Subject[];
  topics: Topic[];
  onDelete: (id: string) => void;
}

export function TestCard({ test, subjects, topics, onDelete }: TestCardProps) {
  const subjectName = resolveName(test.subject, subjects);
  const topicNames = test.topics.map((topicId) => resolveName(topicId, topics)).join(', ');

  return (
    <Card className="group transition hover:-translate-y-0.5 hover:shadow-md">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0 flex-1">
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <Badge status={test.status} />
            <span className="rounded-full bg-brand-50 px-2.5 py-1 text-xs font-medium capitalize text-brand-700">
              {test.type}
            </span>
            <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium capitalize text-slate-600">
              {test.difficulty}
            </span>
          </div>
          <h3 className="truncate text-lg font-semibold text-slate-900">{test.name}</h3>
          <p className="mt-1 text-sm text-slate-500">
            {subjectName}
            {topicNames ? ` · ${topicNames}` : ''}
          </p>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Stat icon={FileQuestion} label="Questions" value={String(test.total_questions)} />
        <Stat icon={Clock3} label="Duration" value={`${test.total_time} min`} />
        <Stat icon={Calendar} label="Marks" value={String(test.total_marks)} />
        <Stat
          icon={Calendar}
          label="Updated"
          value={formatDateTime(test.updated_at ?? test.created_at)}
          compact
        />
      </div>

      <div className="mt-5 flex flex-wrap gap-2 border-t border-slate-100 pt-5">
        <Link
          to={`/tests/${test.id}/edit`}
          className="inline-flex h-9 items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
        >
          <Pencil className="h-4 w-4" />
          Edit
        </Link>
        <Link
          to={`/tests/${test.id}/questions`}
          className="inline-flex h-9 items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
        >
          <FileQuestion className="h-4 w-4" />
          Questions
        </Link>
        <Link
          to={`/tests/${test.id}/preview`}
          className="inline-flex h-9 items-center gap-2 rounded-xl bg-brand-600 px-3 text-sm font-medium text-white transition hover:bg-brand-700"
        >
          Preview
          <ArrowRight className="h-4 w-4" />
        </Link>
        <Button variant="ghost" size="sm" onClick={() => onDelete(test.id)}>
          <Trash2 className="h-4 w-4 text-red-500" />
          Delete
        </Button>
      </div>
    </Card>
  );
}

function Stat({
  icon: Icon,
  label,
  value,
  compact = false,
}: {
  icon: typeof FileQuestion;
  label: string;
  value: string;
  compact?: boolean;
}) {
  return (
    <div className="rounded-xl bg-slate-50 px-3 py-2.5">
      <div className="mb-1 flex items-center gap-1.5 text-slate-400">
        <Icon className="h-3.5 w-3.5" />
        <span className="text-xs font-medium">{label}</span>
      </div>
      <p
        className={
          compact
            ? 'truncate text-xs font-semibold text-slate-700'
            : 'text-sm font-semibold text-slate-800'
        }
      >
        {value}
      </p>
    </div>
  );
}
