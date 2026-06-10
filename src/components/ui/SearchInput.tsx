"use client";

export interface SearchInputProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  label: string;
  id: string;
}

/** Controlled search box with an accessible label and clear button. */
export function SearchInput({
  value,
  onChange,
  placeholder = "Search…",
  label,
  id,
}: SearchInputProps) {
  return (
    <div className="flex flex-col gap-1">
      <label
        htmlFor={id}
        className="text-xs font-medium uppercase tracking-wide text-slate-500"
      >
        {label}
      </label>
      <div className="relative">
        <svg
          className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-500"
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <circle cx="11" cy="11" r="7" />
          <path d="m21 21-4.3-4.3" />
        </svg>
        <input
          id={id}
          type="search"
          value={value}
          placeholder={placeholder}
          onChange={(e) => onChange(e.target.value)}
          className="w-full rounded-md border border-surface-border bg-surface-overlay py-1.5 pl-8 pr-3 text-sm text-slate-200 placeholder:text-slate-500 transition-colors hover:border-slate-600 focus:border-brand focus:outline-none focus-visible:ring-2 focus-visible:ring-brand/40"
        />
      </div>
    </div>
  );
}
