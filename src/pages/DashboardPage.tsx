import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FileQuestion, Plus, Search } from 'lucide-react';
import { deleteTest, fetchTests } from '../api/tests';
import { fetchSubjects, fetchTopics } from '../api/subjects';
import { getErrorMessage } from '../api/client';
import { TestCard } from '../components/tests/TestCard';
import { Alert } from '../components/ui/Alert';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { EmptyState } from '../components/ui/EmptyState';
import { Input } from '../components/ui/Input';
import { Select } from '../components/ui/Select';
import { Spinner } from '../components/ui/Spinner';
import type { Subject, Test, TestStatus, Topic } from '../types';
import { TEST_STATUSES } from '../utils/constants';

export function DashboardPage() {
  const navigate = useNavigate();
  const [tests, setTests] = useState<Test[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [topics, setTopics] = useState<Topic[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [page, setPage] = useState(1);
  const pageSize = 12;

  const loadData = async () => {
    try {
      setLoading(true);
      setError('');
      const [testsData, subjectsData, topicsData] = await Promise.all([
        fetchTests(),
        fetchSubjects(),
        fetchTopics(),
      ]);
      setTests(testsData);
      setSubjects(subjectsData);
      setTopics(topicsData);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load tests.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadData();
  }, []);

  const filteredTests = useMemo(() => {
    return tests
      .filter((test) => {
        const matchesSearch = test.name.toLowerCase().includes(search.toLowerCase());
        const matchesStatus = statusFilter === 'all' || test.status === statusFilter;
        const matchesType = typeFilter === 'all' || test.type === typeFilter;
        return matchesSearch && matchesStatus && matchesType;
      })
      .sort(
        (a, b) =>
          new Date(b.updated_at ?? b.created_at).getTime() -
          new Date(a.updated_at ?? a.created_at).getTime(),
      );
  }, [tests, search, statusFilter, typeFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredTests.length / pageSize));
  const paginatedTests = filteredTests.slice((page - 1) * pageSize, page * pageSize);

  useEffect(() => {
    setPage(1);
  }, [search, statusFilter, typeFilter]);

  const stats = useMemo(() => {
    const countByStatus = (status: TestStatus) =>
      tests.filter((test) => test.status === status).length;
    return {
      total: tests.length,
      live: countByStatus('live'),
      draft: countByStatus('draft'),
      scheduled: countByStatus('scheduled'),
    };
  }, [tests]);

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this test?')) return;
    try {
      await deleteTest(id);
      setTests((current) => current.filter((test) => test.id !== id));
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to delete test.'));
    }
  };

  if (loading) {
    return <Spinner fullScreen label="Loading dashboard..." />;
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-sm font-medium text-brand-600">Dashboard</p>
          <h2 className="mt-1 text-3xl font-bold tracking-tight text-slate-900">All Tests</h2>
          <p className="mt-2 text-slate-500">
            Manage your assessments, track status, and continue building tests.
          </p>
        </div>
        <Button onClick={() => navigate('/tests/new')}>
          <Plus className="h-4 w-4" />
          Create New Test
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total Tests" value={stats.total} />
        <StatCard label="Live Tests" value={stats.live} accent="text-emerald-600" />
        <StatCard label="Drafts" value={stats.draft} accent="text-amber-600" />
        <StatCard label="Scheduled" value={stats.scheduled} accent="text-blue-600" />
      </div>

      <Card>
        <div className="grid gap-4 lg:grid-cols-[1fr_180px_180px]">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <Input
              placeholder="Search tests by name..."
              className="pl-10"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>
          <Select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
            options={[
              { value: 'all', label: 'All Statuses' },
              ...TEST_STATUSES.map((status) => ({ value: status.value, label: status.label })),
            ]}
          />
          <Select
            value={typeFilter}
            onChange={(event) => setTypeFilter(event.target.value)}
            options={[
              { value: 'all', label: 'All Types' },
              { value: 'chapterwise', label: 'Chapterwise' },
              { value: 'pyq', label: 'PYQ' },
              { value: 'mock', label: 'Mock' },
            ]}
          />
        </div>
      </Card>

      {error && <Alert variant="error">{error}</Alert>}

      {filteredTests.length === 0 ? (
        <EmptyState
          icon={<FileQuestion className="h-10 w-10" />}
          title="No tests found"
          description="Create your first test or adjust your filters to see more results."
          action={
            <Link
              to="/tests/new"
              className="inline-flex h-11 items-center gap-2 rounded-xl bg-brand-600 px-4 text-sm font-medium text-white"
            >
              <Plus className="h-4 w-4" />
              Create Test
            </Link>
          }
        />
      ) : (
        <>
          <div className="grid gap-5 xl:grid-cols-2">
            {paginatedTests.map((test) => (
              <TestCard
                key={test.id}
                test={test}
                subjects={subjects}
                topics={topics}
                onDelete={handleDelete}
              />
            ))}
          </div>

          {totalPages > 1 && (
            <div className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white px-4 py-3">
              <p className="text-sm text-slate-500">
                Showing {(page - 1) * pageSize + 1}–
                {Math.min(page * pageSize, filteredTests.length)} of {filteredTests.length} tests
              </p>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page === 1}
                  onClick={() => setPage((current) => current - 1)}
                >
                  Previous
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page === totalPages}
                  onClick={() => setPage((current) => current + 1)}
                >
                  Next
                </Button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}

function StatCard({
  label,
  value,
  accent = 'text-slate-900',
}: {
  label: string;
  value: number;
  accent?: string;
}) {
  return (
    <Card padding="sm">
      <p className="text-sm text-slate-500">{label}</p>
      <p className={`mt-2 text-3xl font-bold ${accent}`}>{value}</p>
    </Card>
  );
}
