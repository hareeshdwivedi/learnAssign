interface TestMetaRowProps {
  label: string;
  values: string[];
  /** Render as plain comma-separated text instead of tag chips. */
  plain?: boolean;
}

/** Displays a labelled subject/topic/sub-topic row, shared by the test detail screens. */
export function TestMetaRow({ label, values, plain = false }: TestMetaRowProps) {
  const visible = values.filter(Boolean);
  return (
    <div className="flex items-center gap-2">
      <span className="w-20 shrink-0 text-slate-400">{label}</span>
      <span className="flex flex-wrap gap-1.5">
        {visible.length === 0 ? (
          <span className="text-slate-400">—</span>
        ) : plain ? (
          <span className="font-medium text-slate-700">{visible.join(', ')}</span>
        ) : (
          visible.map((value) => (
            <span
              key={value}
              className="rounded-md border border-tag-border bg-tag-bg px-2 py-0.5 text-xs font-medium text-tag-text"
            >
              {value}
            </span>
          ))
        )}
      </span>
    </div>
  );
}
