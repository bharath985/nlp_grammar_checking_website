import { useState } from 'react';
import {
  ArrowLeftRight,
  Eraser,
  FileCode2,
  GitCompare,
  Loader2,
} from 'lucide-react';
import { compareSimilarity, MAX_TEXT_LENGTH } from '../../api/client';
import { SAMPLE_TEXTS, validateSingleText } from '../../utils/textHelpers';
import ErrorBanner from '../common/ErrorBanner';
import LoadingCard from '../common/LoadingCard';

const VERDICT_THEME = {
  'Very Similar': {
    badge:
      'bg-emerald-100 text-emerald-800 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800',
    stroke: '#10b981',
  },
  'Somewhat Similar': {
    badge:
      'bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800',
    stroke: '#f59e0b',
  },
  Different: {
    badge:
      'bg-rose-100 text-rose-800 border-rose-200 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-800',
    stroke: '#f43f5e',
  },
};

function CircularGauge({ percentage, verdict }) {
  const radius = 56;
  const strokeWidth = 10;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.min(100, Math.max(0, percentage));
  const offset = circumference - (clamped / 100) * circumference;
  const theme = VERDICT_THEME[verdict] || VERDICT_THEME['Somewhat Similar'];

  return (
    <div className="relative inline-flex items-center justify-center">
      <svg className="h-36 w-36 -rotate-90" viewBox="0 0 136 136">
        <circle
          cx="68"
          cy="68"
          r={radius}
          fill="none"
          className="stroke-slate-200 dark:stroke-slate-800"
          strokeWidth={strokeWidth}
        />
        <circle
          cx="68"
          cy="68"
          r={radius}
          fill="none"
          stroke={theme.stroke}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className="transition-all duration-500 ease-out"
        />
      </svg>
      <div className="absolute flex flex-col items-center text-center">
        <span className="text-2xl font-extrabold text-slate-900 dark:text-slate-100">
          {Math.round(clamped * 10) / 10}%
        </span>
        <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
          Similarity
        </span>
      </div>
    </div>
  );
}

function MetricBar({ label, valuePct }) {
  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between text-xs">
        <span className="font-medium text-slate-700 dark:text-slate-300">{label}</span>
        <span className="font-semibold text-slate-900 dark:text-slate-100">
          {valuePct}%
        </span>
      </div>
      <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
        <div
          className="h-full rounded-full bg-indigo-600 transition-all duration-300 dark:bg-indigo-500"
          style={{ width: `${Math.min(100, Math.max(0, valuePct))}%` }}
        />
      </div>
    </div>
  );
}

export default function TextSimilarity() {
  const [text1, setText1] = useState('');
  const [text2, setText2] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleCompare = async () => {
    const err1 = validateSingleText(text1, 'Text 1');
    if (err1) {
      setError(err1);
      return;
    }
    const err2 = validateSingleText(text2, 'Text 2');
    if (err2) {
      setError(err2);
      return;
    }

    setLoading(true);
    setError('');
    try {
      const data = await compareSimilarity({ text1, text2 });
      setResult(data);
    } catch (err) {
      setError(err.message || 'Failed to compare texts.');
    } finally {
      setLoading(false);
    }
  };

  const handleLoadSample = () => {
    setText1(SAMPLE_TEXTS.similarity1);
    setText2(SAMPLE_TEXTS.similarity2);
    setResult(null);
    setError('');
  };

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-sm font-semibold text-slate-800 dark:text-slate-100">
            Text Similarity Checker
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Compare two texts using TF-IDF cosine similarity, Jaccard overlap, and common terms.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleLoadSample}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            <FileCode2 className="h-3.5 w-3.5" />
            Load sample text
          </button>
          <button
            type="button"
            onClick={() => {
              setText1(text2);
              setText2(text1);
              setResult(null);
            }}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            <ArrowLeftRight className="h-3.5 w-3.5" />
            Swap
          </button>
          <button
            type="button"
            onClick={() => {
              setText1('');
              setText2('');
              setResult(null);
              setError('');
            }}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            <Eraser className="h-3.5 w-3.5" />
            Clear
          </button>
          <button
            type="button"
            onClick={handleCompare}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <GitCompare className="h-4 w-4" />
            )}
            <span>{loading ? 'Comparing...' : 'Compare'}</span>
          </button>
        </div>
      </div>

      <ErrorBanner message={error} onRetry={handleCompare} />

      {/* Side-by-side Text Boxes */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="mb-2 flex items-center justify-between">
            <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-100">
              Text 1
            </h3>
            <span
              className={`text-xs ${
                text1.length > MAX_TEXT_LENGTH
                  ? 'font-semibold text-rose-600 dark:text-rose-400'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              {text1.length.toLocaleString()}/{MAX_TEXT_LENGTH.toLocaleString()} chars
            </span>
          </div>
          <textarea
            value={text1}
            onChange={(e) => {
              setText1(e.target.value);
              if (result) setResult(null);
              if (error) setError('');
            }}
            rows={7}
            placeholder="Paste first text here..."
            className="w-full resize-y rounded-xl border border-slate-200 bg-slate-50/50 p-3.5 text-sm leading-relaxed text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:bg-white focus:ring-2 focus:ring-indigo-100 dark:border-slate-700 dark:bg-slate-950/60 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-indigo-500 dark:focus:bg-slate-950 dark:focus:ring-indigo-900/50"
          />
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="mb-2 flex items-center justify-between">
            <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-100">
              Text 2
            </h3>
            <span
              className={`text-xs ${
                text2.length > MAX_TEXT_LENGTH
                  ? 'font-semibold text-rose-600 dark:text-rose-400'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              {text2.length.toLocaleString()}/{MAX_TEXT_LENGTH.toLocaleString()} chars
            </span>
          </div>
          <textarea
            value={text2}
            onChange={(e) => {
              setText2(e.target.value);
              if (result) setResult(null);
              if (error) setError('');
            }}
            rows={7}
            placeholder="Paste second text here..."
            className="w-full resize-y rounded-xl border border-slate-200 bg-slate-50/50 p-3.5 text-sm leading-relaxed text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:bg-white focus:ring-2 focus:ring-indigo-100 dark:border-slate-700 dark:bg-slate-950/60 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-indigo-500 dark:focus:bg-slate-950 dark:focus:ring-indigo-900/50"
          />
        </div>
      </div>

      {/* Results / Loading / Empty State */}
      {loading ? (
        <LoadingCard
          title="Comparing texts..."
          subtitle="Computing TF-IDF cosine similarity and Jaccard overlap"
        />
      ) : !result ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-white/60 px-4 py-12 text-center dark:border-slate-800 dark:bg-slate-900/40">
          <GitCompare className="h-8 w-8 text-slate-300 dark:text-slate-600" />
          <p className="mt-3 text-sm font-semibold text-slate-700 dark:text-slate-200">
            Ready to compare two texts
          </p>
          <p className="mt-1 max-w-md text-xs text-slate-500 dark:text-slate-400">
            Fill in both Text 1 and Text 2 above—or load a sample pair—then click{' '}
            <strong>Compare</strong> to view similarity scores and shared words.
          </p>
          <button
            type="button"
            onClick={handleLoadSample}
            className="mt-4 inline-flex items-center gap-1.5 rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700 transition hover:bg-indigo-100 dark:border-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-300 dark:hover:bg-indigo-900/60"
          >
            <FileCode2 className="h-3.5 w-3.5" />
            Load sample text
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Circular Gauge + Verdict */}
          <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-sm dark:border-slate-800 dark:bg-slate-900 lg:col-span-4">
            <CircularGauge
              percentage={result.overall_similarity_percentage}
              verdict={result.verdict}
            />
            <span
              className={`mt-4 rounded-full border px-3 py-1 text-xs font-semibold ${
                (VERDICT_THEME[result.verdict] || VERDICT_THEME['Somewhat Similar']).badge
              }`}
            >
              {result.verdict}
            </span>
          </div>

          {/* Scores + Common Words Chips */}
          <div className="flex flex-col justify-between space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 lg:col-span-8">
            <div className="space-y-4">
              <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                Similarity Scores
              </h3>
              <MetricBar
                label={`TF-IDF Cosine Similarity (${result.tfidf_cosine_similarity})`}
                valuePct={Math.round(result.tfidf_cosine_similarity * 1000) / 10}
              />
              <MetricBar
                label={`Jaccard Similarity (${result.jaccard_similarity})`}
                valuePct={Math.round(result.jaccard_similarity * 1000) / 10}
              />
            </div>

            <div>
              <div className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                Common Words ({result.common_words.length})
              </div>
              {result.common_words.length > 0 ? (
                <div className="flex flex-wrap gap-1.5">
                  {result.common_words.map((word) => (
                    <span
                      key={word}
                      className="rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 text-xs font-medium text-indigo-800 dark:border-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-300"
                    >
                      {word}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-slate-400 dark:text-slate-500">
                  No common words found.
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
