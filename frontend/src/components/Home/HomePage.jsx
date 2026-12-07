import {
  ArrowRight,
  CheckCircle2,
  Cpu,
  FileText,
  GitCompare,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';

const MODULES = [
  {
    id: 'grammar',
    title: 'Grammar Checker',
    description:
      'Catch spelling mistakes, grammar errors, and punctuation issues with clear explanations, inline highlights, and one-click fixes.',
    highlights: ['Inline error highlights', 'Apply fix per issue or Fix All', 'Copy corrected text'],
    icon: CheckCircle2,
    accent: 'text-emerald-600 bg-emerald-50 dark:bg-emerald-950/60 dark:text-emerald-400',
  },
  {
    id: 'summarizer',
    title: 'Text Summarizer',
    description:
      'Condense long articles, essays, and reports into crisp extractive summaries using TextRank without changing original facts.',
    highlights: ['Short, Medium & Long modes', 'Word count & compression ratio', 'One-click summary copy'],
    icon: FileText,
    accent: 'text-indigo-600 bg-indigo-50 dark:bg-indigo-950/60 dark:text-indigo-400',
  },
  {
    id: 'similarity',
    title: 'Text Similarity',
    description:
      'Compare two documents side by side to measure lexical overlap, TF-IDF cosine similarity, Jaccard index, and shared vocabulary.',
    highlights: ['Circular percentage gauge', 'Cosine & Jaccard breakdown', 'Common words chips'],
    icon: GitCompare,
    accent: 'text-amber-600 bg-amber-50 dark:bg-amber-950/60 dark:text-amber-400',
  },
];

export default function HomePage({ onSelectTab, health }) {
  const isOnline = health?.status === 'ok';

  return (
    <div className="space-y-8">
      {/* Hero */}
      <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-10">
        <div className="mx-auto max-w-3xl text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700 dark:border-indigo-900 dark:bg-indigo-950/70 dark:text-indigo-300">
            <Sparkles className="h-3.5 w-3.5" />
            Lightweight CPU-Only NLP Toolkit
          </div>
          <h2 className="mt-4 text-2xl font-extrabold tracking-tight text-slate-900 dark:text-slate-50 sm:text-4xl">
            Write clearer, summarize faster, and compare texts effortlessly.
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300 sm:text-base">
            <strong>TextTrio</strong> brings together three practical natural language
            processing modules powered by Python FastAPI and designed to run smoothly on any
            standard laptop with no GPU required.
          </p>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => onSelectTab('grammar')}
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
            >
              <span>Start with Grammar</span>
              <ArrowRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => onSelectTab('summarizer')}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              <span>Try Summarizer</span>
            </button>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-4 text-xs text-slate-500 dark:text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              <Cpu className="h-4 w-4 text-indigo-500" />
              Runs on standard CPU laptops
            </span>
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4 text-emerald-500" />
              Backend status:{' '}
              <strong
                className={
                  isOnline
                    ? 'text-emerald-600 dark:text-emerald-400'
                    : 'text-rose-600 dark:text-rose-400'
                }
              >
                {isOnline ? 'Connected (localhost:8000)' : 'Offline'}
              </strong>
            </span>
          </div>
        </div>
      </section>

      {/* 3 Module Cards */}
      <section className="grid grid-cols-1 gap-6 md:grid-cols-3">
        {MODULES.map((mod) => {
          const Icon = mod.icon;
          return (
            <div
              key={mod.id}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:border-indigo-300 hover:shadow-md dark:border-slate-800 dark:bg-slate-900 dark:hover:border-indigo-700"
            >
              <div>
                <div
                  className={`inline-flex h-11 w-11 items-center justify-center rounded-xl ${mod.accent}`}
                >
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 text-lg font-bold text-slate-900 dark:text-slate-100">
                  {mod.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  {mod.description}
                </p>
                <ul className="mt-4 space-y-1.5 text-xs text-slate-500 dark:text-slate-400">
                  {mod.highlights.map((item) => (
                    <li key={item} className="flex items-center gap-2">
                      <span className="h-1.5 w-1.5 rounded-full bg-indigo-500" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <button
                type="button"
                onClick={() => onSelectTab(mod.id)}
                className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm font-semibold text-slate-800 transition hover:bg-indigo-600 hover:text-white dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-indigo-600"
              >
                <span>Open {mod.title}</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          );
        })}
      </section>
    </div>
  );
}
