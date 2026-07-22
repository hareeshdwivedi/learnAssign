import type { ReactNode } from 'react';
import { AlertCircle, CheckCircle2, Info } from 'lucide-react';
import { cn } from '../../utils/cn';

type AlertVariant = 'error' | 'success' | 'warning' | 'info';

interface AlertProps {
  variant?: AlertVariant;
  children: ReactNode;
  icon?: boolean;
  className?: string;
}

const VARIANTS: Record<AlertVariant, { container: string; Icon: typeof AlertCircle }> = {
  error: { container: 'border-red-200 bg-red-50 text-red-700', Icon: AlertCircle },
  success: { container: 'border-emerald-200 bg-emerald-50 text-emerald-700', Icon: CheckCircle2 },
  warning: { container: 'border-amber-200 bg-amber-50 text-amber-700', Icon: AlertCircle },
  info: { container: 'border-brand-200 bg-brand-50 text-brand-700', Icon: Info },
};

export function Alert({ variant = 'error', children, icon = false, className }: AlertProps) {
  const { container, Icon } = VARIANTS[variant];
  return (
    <div
      role={variant === 'error' ? 'alert' : 'status'}
      className={cn(
        'flex items-center gap-2 rounded-xl border px-4 py-3 text-sm',
        container,
        className,
      )}
    >
      {icon && <Icon className="h-4 w-4 shrink-0" />}
      <span>{children}</span>
    </div>
  );
}
