import { Loader2 } from 'lucide-react';

export default function LoadingCard({ title = 'Processing...', subtitle = 'Running local NLP pipeline' }) {
  return (
    <div className="flex min-h-[220px] flex-col items-center justify-center rounded-xl border border-dashed border-indigo-200 bg-indigo-50/30 p-6 text-center dark:border-indigo-900/70 dark:bg-indigo-950/20">
      <Loader2 className="h-8 w-8 animate-spin text-indigo-600 dark:text-indigo-400" />
      <p className="mt-3 text-sm font-semibold text-slate-800 dark:text-slate-100">
        {title}
      </p>
      <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{subtitle}</p>
    </div>
  );
}
