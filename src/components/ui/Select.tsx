"use client";

import { cn } from "@/lib/utils";

export interface SelectOption<T extends string> {
  value: T;
  label: string;
}

export interface SelectProps<T extends string> {
  value: T;
  options: ReadonlyArray<SelectOption<T>>;
  onChange: (value: T) => void;
  label: string;
  id: string;
  className?: string;
}

/** Accessible, controlled native select with a visible label. */
export function Select<T extends string>({
  value,
  options,
  onChange,
  label,
  id,
  className,
}: SelectProps<T>) {
  return (
    <div className={cn("flex flex-col gap-1", className)}>
      <label
        htmlFor={id}
        className="text-xs font-medium uppercase tracking-wide text-slate-500"
      >
        {label}
      </label>
      <select
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value as T)}
        className="rounded-md border border-surface-border bg-surface-overlay px-3 py-1.5 text-sm text-slate-200 transition-colors hover:border-slate-600 focus:border-brand focus:outline-none focus-visible:ring-2 focus-visible:ring-brand/40"
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </div>
  );
}
