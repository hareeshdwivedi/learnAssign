import { cn } from '../../utils/cn';

interface RadioOption {
  value: string;
  label: string;
}

interface RadioGroupProps {
  label?: string;
  options: RadioOption[];
  value: string;
  onChange: (value: string) => void;
  className?: string;
}

export function RadioGroup({ label, options, value, onChange, className }: RadioGroupProps) {
  return (
    <div className="space-y-2">
      {label && <label className="block text-sm font-medium text-slate-700">{label}</label>}
      <div className={cn('flex flex-wrap gap-6', className)}>
        {options.map((option) => (
          <label key={option.value} className="flex items-center gap-2 text-sm text-slate-700">
            <span
              className={cn(
                'flex h-4 w-4 items-center justify-center rounded-full border transition',
                value === option.value ? 'border-brand-600' : 'border-slate-300',
              )}
            >
              {value === option.value && <span className="h-2 w-2 rounded-full bg-brand-600" />}
            </span>
            <input
              type="radio"
              className="sr-only"
              checked={value === option.value}
              onChange={() => onChange(option.value)}
            />
            {option.label}
          </label>
        ))}
      </div>
    </div>
  );
}
