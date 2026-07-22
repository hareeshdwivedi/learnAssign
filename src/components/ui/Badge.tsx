import type { TestStatus } from '../../types';
import { getStatusMeta } from '../../utils/format';
import { cn } from '../../utils/cn';

interface BadgeProps {
  status?: TestStatus | null;
  label?: string;
  className?: string;
}

export function Badge({ status, label, className }: BadgeProps) {
  const meta = status ? getStatusMeta(status) : null;

  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold',
        meta?.color ?? 'bg-slate-100 text-slate-700',
        className,
      )}
    >
      {label ?? meta?.label ?? 'Unknown'}
    </span>
  );
}
