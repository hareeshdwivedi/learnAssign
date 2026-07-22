export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ??
  (import.meta.env.DEV ? '/api' : 'https://admin-moderator-backend-staging.up.railway.app/api');

export const TOKEN_KEY = 'preproute_auth_token';
export const USER_KEY = 'preproute_auth_user';

export const TEST_TYPES = [
  { value: 'chapterwise', label: 'Chapterwise' },
  { value: 'pyq', label: 'PYQ' },
  { value: 'mock', label: 'Mock Test' },
] as const;

export const DIFFICULTIES = [
  { value: 'easy', label: 'Easy' },
  { value: 'medium', label: 'Medium' },
  { value: 'hard', label: 'Hard' },
] as const;

export const TEST_STATUSES = [
  { value: 'draft', label: 'Draft', color: 'bg-slate-100 text-slate-700' },
  { value: 'live', label: 'Live', color: 'bg-emerald-100 text-emerald-700' },
  { value: 'unpublished', label: 'Unpublished', color: 'bg-amber-100 text-amber-700' },
  { value: 'scheduled', label: 'Scheduled', color: 'bg-blue-100 text-blue-700' },
  { value: 'expired', label: 'Expired', color: 'bg-red-100 text-red-700' },
] as const;

export const CORRECT_OPTIONS = [
  { value: 'option1', label: 'Option A' },
  { value: 'option2', label: 'Option B' },
  { value: 'option3', label: 'Option C' },
  { value: 'option4', label: 'Option D' },
] as const;
