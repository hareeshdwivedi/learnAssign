import { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown, X } from 'lucide-react';
import { cn } from '../../utils/cn';

interface Option {
  id: string;
  name: string;
}

interface MultiSelectProps {
  label?: string;
  options: Option[];
  value: string[];
  onChange: (value: string[]) => void;
  placeholder?: string;
  error?: string;
  disabled?: boolean;
  emptyText?: string;
}

export function MultiSelect({
  label,
  options,
  value,
  onChange,
  placeholder = 'Choose from Drop-down',
  error,
  disabled,
  emptyText = 'No options available',
}: MultiSelectProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const toggle = (id: string) => {
    onChange(value.includes(id) ? value.filter((item) => item !== id) : [...value, id]);
  };

  const selectedOptions = options.filter((option) => value.includes(option.id));

  return (
    <div className="space-y-2" ref={containerRef}>
      {label && <label className="block text-sm font-medium text-slate-700">{label}</label>}
      <div className="relative">
        <button
          type="button"
          disabled={disabled}
          onClick={() => setOpen((prev) => !prev)}
          className={cn(
            'flex min-h-11 w-full items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-left text-sm shadow-sm transition focus:border-brand-500 focus:outline-none focus:ring-4 focus:ring-brand-100 disabled:bg-slate-50',
            error && 'border-red-300',
          )}
        >
          {selectedOptions.length === 0 ? (
            <span className="text-slate-400">{placeholder}</span>
          ) : (
            <span className="flex flex-wrap gap-1.5">
              {selectedOptions.map((option) => (
                <span
                  key={option.id}
                  className="inline-flex items-center gap-1 rounded-md border border-tag-border bg-tag-bg px-2 py-0.5 text-xs font-medium text-tag-text"
                >
                  {option.name}
                  <X
                    className="h-3 w-3 cursor-pointer"
                    onClick={(event) => {
                      event.stopPropagation();
                      toggle(option.id);
                    }}
                  />
                </span>
              ))}
            </span>
          )}
          <ChevronDown className="h-4 w-4 shrink-0 text-slate-400" />
        </button>

        {open && !disabled && (
          <div className="absolute z-20 mt-1 max-h-56 w-full overflow-y-auto rounded-xl border border-slate-200 bg-white p-1 shadow-lg">
            {options.length === 0 ? (
              <p className="px-3 py-2 text-sm text-slate-400">{emptyText}</p>
            ) : (
              options.map((option) => (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => toggle(option.id)}
                  className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm text-slate-700 hover:bg-slate-50"
                >
                  {option.name}
                  {value.includes(option.id) && <Check className="h-4 w-4 text-brand-600" />}
                </button>
              ))
            )}
          </div>
        )}
      </div>
      {error && <p className="text-sm text-red-600">{error}</p>}
    </div>
  );
}
