import { cn } from '../../utils/cn';

interface LogoProps {
  className?: string;
  showWordmark?: boolean;
}

export function Logo({ className, showWordmark = true }: LogoProps) {
  return (
    <div className={cn('flex items-center gap-2', className)}>
      <svg width="26" height="26" viewBox="0 0 32 32" fill="none" aria-hidden>
        <path
          d="M8 20c0-5 4-9 9-9 3.5 0 6 2 6 5s-2.5 5-6 5h-3"
          stroke="#4f6ef7"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <circle cx="9" cy="22" r="4" fill="#4f6ef7" />
        <circle cx="9" cy="22" r="1.6" fill="#fff" />
      </svg>
      {showWordmark && (
        <span className="text-lg font-bold tracking-tight text-slate-900">
          Prep<span className="text-brand-600">route</span>
        </span>
      )}
    </div>
  );
}
