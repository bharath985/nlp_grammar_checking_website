import { useMemo, useState } from 'react';
import {
  AlignLeft,
  Eraser,
  FileCode2,
  Loader2,
  Sparkles,
} from 'lucide-react';
import { MAX_TEXT_LENGTH, summarizeText } from '../../api/client';
import { countWords, SAMPLE_TEXTS, validateSingleText } from '../../utils/textHelpers';
import CopyButton from '../common/CopyButton';
import ErrorBanner from '../common/ErrorBanner';
import LoadingCard from '../common/LoadingCard';
import StatBadge from '../common/StatBadge';

export default function TextSummarizer() {
  const [text, setText] = useState('');
  const [length, setLength] = useState('medium');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSummarize = async () => {
    const validationErr = validateSingleText(text, 'text');
    if (validationErr) {
      setError(validationErr);
      return;
    }
    setLoading(true);
    setError('');
    try {
      const data = await summarizeText({ text, length });
      setResult(data);
    } catch (err) {
      setError(err.message || 'Failed to summarize text.');
    } finally {
      setLoading(false);
    }
  };

  const handleLoadSample = () => {
    setText(SAMPLE_TEXTS.summarizer);
    setResult(null);
    setError('');
  };

  const wordCount = useMemo(() => countWords(text), [text]);
  const isOverLimit = text.length > MAX_TEXT_LENGTH;

  return (
    <div className="space-y-5">
      {/* Controls Bar */}
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-3">
          <span className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
            Summary Length
          </span>
          <div className="flex items-center rounded-lg bg-slate-100 p-0.5 dark:bg-slate-800">
            {['short', 'medium', 'long'].map((opt) => (
              <button
                key={opt}
                type="button"
                onClick={() => setLength(opt)}
                className={`rounded-md px-3 py-1.5 text-xs font-semibold capitalize transition ${
                  length === opt
                    ? 'bg-white text-indigo-700 shadow-sm dark:bg-slate-900 dark:text-indigo-400'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
                }`}
              >
                {opt}
              </button>
            ))}
          </div>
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
              setText('');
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
            onClick={handleSummarize}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Sparkles className="h-4 w-4" />
            )}
            <span>{loading ? 'Summarizing...' : 'Summarize'}</span>
          </button>
        </div>
      </div>

      <ErrorBanner message={error} onRetry={handleSummarize} />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm font-semibold text-slate-800 dark:text-slate-100">
              Source Document
            </h2>
            <span
              className={`text-xs ${
                isOverLimit
                  ? 'font-semibold text-rose-600 dark:text-rose-400'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              {wordCount} words • {text.length.toLocaleString()}/{MAX_TEXT_LENGTH.toLocaleString()} chars
            </span>
          </div>
          <textarea
            value={text}
            onChange={(e) => {
              setText(e.target.value);
              if (result) setResult(null);
              if (error) setError('');
            }}
            rows={11}
            placeholder='Paste an article or essay here, or click "Load sample text"...'
            className="w-full resize-y rounded-xl border border-slate-200 bg-slate-50/50 p-3.5 text-sm leading-relaxed text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:bg-white focus:ring-2 focus:ring-indigo-100 dark:border-slate-700 dark:bg-slate-950/60 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-indigo-500 dark:focus:bg-slate-950 dark:focus:ring-indigo-900/50"
          />
        </div>

        <div className="space-y-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="mb-3 flex items-center justify-between border-b border-slate-100 pb-3 dark:border-slate-800">
              <div>
                <h2 className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                  TextRank Summary
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Extractive summary via <code className="font-mono">sumy</code> TextRank
                </p>
              </div>
              <CopyButton text={result?.summary || ''} label="Copy" />
            </div>

            {loading ? (
              <LoadingCard
                title="Generating summary..."
                subtitle="Ranking key sentences with TextRank"
              />
            ) : !result ? (
              <div className="flex min-h-[220px] flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 px-4 py-8 text-center dark:border-slate-700">
                <AlignLeft className="h-8 w-8 text-slate-300 dark:text-slate-600" />
                <p className="mt-3 text-sm font-semibold text-slate-700 dark:text-slate-200">
                  No summary generated yet
                </p>
                <p className="mt-1 max-w-xs text-xs text-slate-500 dark:text-slate-400">
                  Paste an article on the left, select Short, Medium, or Long, and click{' '}
                  <strong>Summarize</strong>.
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
              <div className="rounded-xl bg-slate-50/70 p-4 text-sm leading-7 text-slate-800 dark:bg-slate-950/60 dark:text-slate-200">
                {result.summary}
              </div>
            )}
          </div>

          {result ? (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <StatBadge label="Original Words" value={result.original_word_count} />
              <StatBadge label="Summary Words" value={result.summary_word_count} />
              <StatBadge label="Compression Ratio" value={result.compression_ratio} />
              <StatBadge label="Reduced" value={`${result.reduction_percentage}%`} />
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
