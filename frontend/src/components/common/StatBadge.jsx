export default function StatBadge({ label, value, sub }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="text-[11px] font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">
        {label}
      </div>
      <div className="mt-0.5 flex items-baseline gap-1.5">
        <span className="text-lg font-semibold text-slate-900 dark:text-slate-100">
          {value}
        </span>
        {sub ? (
          <span className="text-xs text-slate-500 dark:text-slate-400">{sub}</span>
        ) : null}
      </div>
    </div>
  );
}
