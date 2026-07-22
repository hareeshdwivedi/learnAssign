import { ChevronDown, ChevronUp } from 'lucide-react';

interface StepperProps {
  label?: string;
  value: number;
  onChange: (value: number) => void;
  step?: number;
  min?: number;
  max?: number;
}

export function Stepper({ label, value, onChange, step = 1, min, max }: StepperProps) {
  const clamp = (next: number) => {
    if (min !== undefined && next < min) return min;
    if (max !== undefined && next > max) return max;
    return next;
  };

  return (
    <div className="space-y-2">
      {label && <label className="block text-sm font-medium text-slate-700">{label}</label>}
      <div className="flex h-11 items-center rounded-xl border border-slate-200 bg-white px-3 shadow-sm focus-within:border-brand-500 focus-within:ring-4 focus-within:ring-brand-100">
        <input
          type="number"
          value={Number.isNaN(value) ? '' : value}
          onChange={(event) => onChange(clamp(Number(event.target.value)))}
          className="w-full bg-transparent text-sm text-slate-900 outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
        />
        <div className="flex flex-col">
          <button
            type="button"
            onClick={() => onChange(clamp(value + step))}
            className="text-slate-400 hover:text-slate-700"
            aria-label="Increase"
          >
            <ChevronUp className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => onChange(clamp(value - step))}
            className="text-slate-400 hover:text-slate-700"
            aria-label="Decrease"
          >
            <ChevronDown className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
