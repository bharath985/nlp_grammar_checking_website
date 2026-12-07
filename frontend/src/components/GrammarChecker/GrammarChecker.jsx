import { useMemo, useState } from 'react';
import {
  Check,
  CheckCheck,
  Eraser,
  FileCode2,
  Loader2,
  Sparkles,
  Wand2,
} from 'lucide-react';
import { checkGrammar, MAX_TEXT_LENGTH } from '../../api/client';
import {
  buildHighlightedSegments,
  countWords,
  getIssueStyle,
  SAMPLE_TEXTS,
  validateSingleText,
} from '../../utils/textHelpers';
import CopyButton from '../common/CopyButton';
import ErrorBanner from '../common/ErrorBanner';
import LoadingCard from '../common/LoadingCard';
import StatBadge from '../common/StatBadge';

export default function GrammarChecker() {
  const [text, setText] = useState('');
  const [result, setResult] = useState(null);
  const [ignoredOffsets, setIgnoredOffsets] = useState([]);
  const [selectedSuggestions, setSelectedSuggestions] = useState({});
  const [selectedKey, setSelectedKey] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const runCheck = async (targetText = text) => {
    const validationErr = validateSingleText(targetText, 'text');
    if (validationErr) {
      setError(validationErr);
      return;
    }
    setLoading(true);
    setError('');
    try {
      const data = await checkGrammar({ text: targetText });
      setResult(data);
      setIgnoredOffsets([]);
      setSelectedSuggestions({});
      setSelectedKey(
        data.issues[0] ? `${data.issues[0].offset}-${data.issues[0].length}` : null
      );
    } catch (err) {
      setError(err.message || 'Failed to check grammar.');
    } finally {
      setLoading(false);
    }
  };

  const visibleIssues = useMemo(() => {
    if (!result?.issues) return [];
    return result.issues.filter(
      (issue) => !ignoredOffsets.includes(`${issue.offset}-${issue.length}`)
    );
  }, [result, ignoredOffsets]);

  const segments = useMemo(
    () => buildHighlightedSegments(text, visibleIssues),
    [text, visibleIssues]
  );

  const handleApplyFix = async (issue) => {
    if (!issue.suggestions?.length) return;
    const issueKey = `${issue.offset}-${issue.length}`;
    const replacement = selectedSuggestions[issueKey] ?? issue.suggestions[0];
    const updated =
      text.slice(0, issue.offset) +
      replacement +
      text.slice(issue.offset + issue.length);
    setText(updated);
    await runCheck(updated);
  };

  const handleFixAll = async () => {
    if (!result?.corrected_text) return;
    setText(result.corrected_text);
    await runCheck(result.corrected_text);
  };

  const handleLoadSample = () => {
    setText(SAMPLE_TEXTS.grammar);
    setResult(null);
    setIgnoredOffsets([]);
    setError('');
  };

  const wordCount = useMemo(() => countWords(text), [text]);
  const isOverLimit = text.length > MAX_TEXT_LENGTH;

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-sm font-semibold text-slate-800 dark:text-slate-100">
            Grammar &amp; Spelling Checker
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Detect spelling, grammar, and punctuation issues with instant one-click fixes.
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
              setText('');
              setResult(null);
              setIgnoredOffsets([]);
              setError('');
            }}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            <Eraser className="h-3.5 w-3.5" />
            Clear
          </button>
          <button
            type="button"
            onClick={() => runCheck()}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Sparkles className="h-4 w-4" />
            )}
            <span>{loading ? 'Checking...' : 'Check Grammar'}</span>
          </button>
        </div>
      </div>

      <ErrorBanner message={error} onRetry={() => runCheck()} />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Large Text Box + Highlighted Errors */}
        <div className="space-y-4 lg:col-span-7">
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                Editor
              </h3>
              <div className="flex items-center gap-3">
                <span
                  className={`text-xs ${
                    isOverLimit
                      ? 'font-semibold text-rose-600 dark:text-rose-400'
                      : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  {wordCount} words • {text.length.toLocaleString()}/{MAX_TEXT_LENGTH.toLocaleString()} chars
                </span>
                <CopyButton text={result?.corrected_text ?? text} label="Copy" />
              </div>
            </div>
            <textarea
              value={text}
              onChange={(e) => {
                setText(e.target.value);
                if (result) setResult(null);
                if (error) setError('');
              }}
              rows={9}
              placeholder='Type or paste your text here, or click "Load sample text" above...'
              className="w-full resize-y rounded-xl border border-slate-200 bg-slate-50/50 p-4 text-sm leading-relaxed text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:bg-white focus:ring-2 focus:ring-indigo-100 dark:border-slate-700 dark:bg-slate-950/60 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-indigo-500 dark:focus:bg-slate-950 dark:focus:ring-indigo-900/50"
            />
          </div>

          {result ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                  Errors Highlighted in Text
                </h3>
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  Click any highlight to inspect
                </span>
              </div>
              <div className="min-h-[110px] whitespace-pre-wrap rounded-xl border border-slate-100 bg-slate-50/70 p-4 text-sm leading-7 text-slate-800 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-200">
                {segments.map((seg) => {
                  if (seg.type === 'plain') {
                    return <span key={seg.key}>{seg.text}</span>;
                  }
                  const style = getIssueStyle(seg.issue.error_type);
                  const issueKey = `${seg.issue.offset}-${seg.issue.length}`;
                  const isSelected = selectedKey === issueKey;
                  return (
                    <button
                      key={seg.key}
                      type="button"
                      onClick={() => setSelectedKey(issueKey)}
                      title={seg.issue.message}
                      className={`mx-0.5 inline rounded px-1 py-0.5 text-left transition ${style.underline} ${
                        isSelected ? `ring-2 ${style.ring}` : ''
                      }`}
                    >
                      {seg.text}
                    </button>
                  );
                })}
              </div>
            </div>
          ) : null}

          {result ? (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              <StatBadge label="Issues Found" value={visibleIssues.length} />
              <StatBadge label="Words" value={wordCount} />
              <StatBadge label="Engine" value={result.engine} />
            </div>
          ) : null}
        </div>

        {/* Right: Issues List + Apply fix / Fix All / Copy */}
        <div className="lg:col-span-5">
          <div className="flex h-full flex-col rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3 dark:border-slate-800">
              <div>
                <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                  Issues &amp; Suggested Fixes
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {result
                    ? `${visibleIssues.length} issue${visibleIssues.length === 1 ? '' : 's'} detected`
                    : 'Run a check to view explanations and fixes'}
                </p>
              </div>
              {result ? (
                <div className="flex items-center gap-2">
                  <CopyButton text={result.corrected_text} label="Copy" />
                  <button
                    type="button"
                    onClick={handleFixAll}
                    disabled={visibleIssues.length === 0 || loading}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white shadow-sm hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <CheckCheck className="h-3.5 w-3.5" />
                    Fix All
                  </button>
                </div>
              ) : null}
            </div>

            <div
              className="mt-4 flex-1 space-y-3 overflow-y-auto pr-1"
              style={{ maxHeight: '520px' }}
            >
              {loading ? (
                <LoadingCard
                  title="Checking grammar..."
                  subtitle="Scanning spelling, agreement, and punctuation"
                />
              ) : !result ? (
                <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 px-4 py-12 text-center dark:border-slate-700">
                  <Wand2 className="h-8 w-8 text-slate-300 dark:text-slate-600" />
                  <p className="mt-3 text-sm font-semibold text-slate-700 dark:text-slate-200">
                    No grammar check run yet
                  </p>
                  <p className="mt-1 max-w-xs text-xs text-slate-500 dark:text-slate-400">
                    Enter text on the left or load a sample paragraph, then click{' '}
                    <strong>Check Grammar</strong>.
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
              ) : visibleIssues.length === 0 ? (
                <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-emerald-200 bg-emerald-50/40 py-12 text-center dark:border-emerald-900/60 dark:bg-emerald-950/20">
                  <CheckCheck className="h-8 w-8 text-emerald-500" />
                  <p className="mt-2 text-sm font-semibold text-emerald-900 dark:text-emerald-200">
                    Looking great — no issues found!
                  </p>
                </div>
              ) : (
                visibleIssues.map((issue, idx) => {
                  const style = getIssueStyle(issue.error_type);
                  const issueKey = `${issue.offset}-${issue.length}`;
                  const snippet = text.slice(issue.offset, issue.offset + issue.length);
                  const chosen =
                    selectedSuggestions[issueKey] ?? issue.suggestions?.[0] ?? '';

                  return (
                    <div
                      key={`${issueKey}-${idx}`}
                      onClick={() => setSelectedKey(issueKey)}
                      className={`cursor-pointer rounded-xl border p-3.5 transition ${
                        selectedKey === issueKey
                          ? 'border-indigo-400 bg-indigo-50/30 shadow-sm dark:border-indigo-500 dark:bg-indigo-950/30'
                          : 'border-slate-200 bg-white hover:border-slate-300 dark:border-slate-800 dark:bg-slate-950/40 dark:hover:border-slate-700'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`rounded-full border px-2 py-0.5 text-[11px] font-semibold ${style.badge}`}
                        >
                          {style.label}
                        </span>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setIgnoredOffsets((prev) => [...prev, issueKey]);
                          }}
                          className="text-xs text-slate-400 hover:text-slate-600 dark:hover:text-slate-300"
                        >
                          Ignore
                        </button>
                      </div>

                      <div className="mt-2 font-mono text-xs text-rose-700 dark:text-rose-400">
                        &ldquo;{snippet}&rdquo;
                      </div>
                      <p className="mt-1 text-sm text-slate-700 dark:text-slate-200">
                        {issue.message}
                      </p>

                      {issue.suggestions.length > 0 ? (
                        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-2.5 dark:border-slate-800">
                          <div className="flex flex-wrap items-center gap-1.5">
                            {issue.suggestions.map((rep) => (
                              <button
                                key={rep}
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setSelectedSuggestions((prev) => ({
                                    ...prev,
                                    [issueKey]: rep,
                                  }));
                                }}
                                className={`rounded-md border px-2 py-0.5 text-xs font-medium transition ${
                                  chosen === rep
                                    ? 'border-indigo-400 bg-indigo-50 text-indigo-800 dark:border-indigo-500 dark:bg-indigo-950 dark:text-indigo-200'
                                    : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
                                }`}
                              >
                                {rep}
                              </button>
                            ))}
                          </div>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleApplyFix(issue);
                            }}
                            className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1 text-xs font-semibold text-white shadow-sm transition hover:bg-emerald-700"
                          >
                            <Check className="h-3.5 w-3.5" />
                            Apply fix
                          </button>
                        </div>
                      ) : null}
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
