const NAV_ITEMS = [
  { label: "Overview", icon: "grid", active: true },
  { label: "Deployments", icon: "rocket", active: false },
  { label: "Incidents", icon: "alert", active: false },
  { label: "Tasks", icon: "check", active: false },
  { label: "Releases", icon: "tag", active: false },
] as const;

/**
 * Static navigation rail. This is a single-page dashboard, so the nav is
 * illustrative — it establishes the information architecture a multi-page
 * version would use.
 */
export function Sidebar() {
  return (
    <aside className="hidden w-56 shrink-0 flex-col border-r border-surface-border bg-surface-raised lg:flex">
      <div className="flex h-16 items-center gap-2 border-b border-surface-border px-5">
        <div className="flex h-7 w-7 items-center justify-center rounded-md bg-brand text-sm font-bold text-white">
          E
        </div>
        <span className="text-sm font-semibold text-slate-100">EngOps</span>
      </div>
      <nav className="flex-1 space-y-1 p-3" aria-label="Primary">
        {NAV_ITEMS.map((item) => (
          <span
            key={item.label}
            aria-current={item.active ? "page" : undefined}
            className={
              item.active
                ? "flex items-center gap-3 rounded-md bg-surface-overlay px-3 py-2 text-sm font-medium text-slate-100"
                : "flex items-center gap-3 rounded-md px-3 py-2 text-sm text-slate-400 transition-colors hover:bg-surface-overlay/60 hover:text-slate-200"
            }
          >
            <NavIcon name={item.icon} />
            {item.label}
          </span>
        ))}
      </nav>
      <div className="border-t border-surface-border p-4 text-xs text-slate-500">
        Demo data · v1.0.0
      </div>
    </aside>
  );
}

function NavIcon({ name }: { name: string }) {
  const paths: Record<string, string> = {
    grid: "M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z",
    rocket: "M5 13l4 4M12 3c4 1 6 5 6 9l-3 3c-4 0-8-2-9-6zM9 15l-3 3",
    alert: "M12 9v4m0 4h.01M10.3 4.3l-8 14h19.4z",
    check: "M5 12l4 4L19 6",
    tag: "M3 7l5-3 12 6-3 8-12-6z",
  };
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={paths[name] ?? paths.grid} />
    </svg>
  );
}
