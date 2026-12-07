import { MAX_TEXT_LENGTH } from '../api/client';

export function countWords(text) {
  if (!text) return 0;
  return text.match(/[A-Za-z0-9]+(?:'[A-Za-z0-9]+)?/g)?.length ?? 0;
}

export function validateSingleText(text, label = 'text') {
  if (!text || !text.trim()) {
    return `Please enter some ${label} before running the analysis, or click "Load sample text".`;
  }
  if (text.length > MAX_TEXT_LENGTH) {
    return `Your ${label} is too long (${text.length.toLocaleString()} characters). Maximum allowed is ${MAX_TEXT_LENGTH.toLocaleString()} characters.`;
  }
  return '';
}

export function getIssueStyle(errorType = '') {
  const low = errorType.toLowerCase();
  if (low.includes('misspelling') || low.includes('typographical')) {
    return {
      label: errorType || 'Spelling',
      badge:
        'bg-rose-100 text-rose-800 border-rose-200 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-800',
      underline:
        'bg-rose-100/80 border-b-2 border-rose-500 text-rose-950 dark:bg-rose-900/40 dark:text-rose-200 dark:border-rose-400',
      ring: 'ring-rose-400',
    };
  }
  if (low.includes('style') || low.includes('duplication')) {
    return {
      label: errorType || 'Style',
      badge:
        'bg-violet-100 text-violet-800 border-violet-200 dark:bg-violet-950/60 dark:text-violet-300 dark:border-violet-800',
      underline:
        'bg-violet-100/80 border-b-2 border-violet-500 text-violet-950 dark:bg-violet-900/40 dark:text-violet-200 dark:border-violet-400',
      ring: 'ring-violet-400',
    };
  }
  if (low.includes('whitespace') || low.includes('punctuation')) {
    return {
      label: errorType || 'Punctuation',
      badge:
        'bg-sky-100 text-sky-800 border-sky-200 dark:bg-sky-950/60 dark:text-sky-300 dark:border-sky-800',
      underline:
        'bg-sky-100/80 border-b-2 border-sky-500 text-sky-950 dark:bg-sky-900/40 dark:text-sky-200 dark:border-sky-400',
      ring: 'ring-sky-400',
    };
  }
  return {
    label: errorType || 'Grammar',
    badge:
      'bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800',
    underline:
      'bg-amber-100/80 border-b-2 border-amber-500 text-amber-950 dark:bg-amber-900/40 dark:text-amber-200 dark:border-amber-400',
    ring: 'ring-amber-400',
  };
}

export function buildHighlightedSegments(text, issues) {
  if (!text) return [];
  if (!issues || issues.length === 0) {
    return [{ type: 'plain', text, key: 'plain-0' }];
  }

  const sorted = [...issues].sort((a, b) => a.offset - b.offset);
  const segments = [];
  let cursor = 0;

  for (let i = 0; i < sorted.length; i += 1) {
    const issue = sorted[i];
    const start = issue.offset;
    const end = issue.offset + issue.length;
    if (start < cursor || end > text.length || issue.length <= 0) continue;
    if (start > cursor) {
      segments.push({
        type: 'plain',
        text: text.slice(cursor, start),
        key: `plain-${cursor}`,
      });
    }
    segments.push({
      type: 'issue',
      text: text.slice(start, end),
      issue,
      index: i,
      key: `issue-${start}-${end}-${i}`,
    });
    cursor = end;
  }

  if (cursor < text.length) {
    segments.push({
      type: 'plain',
      text: text.slice(cursor),
      key: `plain-${cursor}`,
    });
  }

  return segments;
}

export const SAMPLE_TEXTS = {
  grammar:
    'Teh team recieved a update about the the project yesterday. He go to the office early to finish the report, and i think your welcome to review it.',
  summarizer:
    'Natural language processing (NLP) has become essential for modern software applications, enabling machines to analyze, condense, and compare human text at scale. While large cloud models often rely on expensive GPUs, lightweight statistical and graph-based methods run effortlessly on a standard laptop CPU. Extractive summarization techniques such as TextRank construct a similarity graph across sentences and rank each sentence by centrality. Using sumy TextRank, systems select representative sentences while preserving factual wording from the source document. These CPU-friendly approaches execute quickly and consume minimal memory. As a result, writers, students, and analysts can distill long articles into concise briefs without specialized hardware.',
  similarity1:
    'Running natural language processing tools locally on a standard laptop CPU keeps privacy high and infrastructure costs low. Extractive algorithms like TextRank and TF-IDF cosine similarity deliver fast results without needing a dedicated GPU.',
  similarity2:
    'Local NLP pipelines on a regular laptop CPU preserve user privacy while keeping costs minimal. Graph-based TextRank and TF-IDF similarity compute accurate results quickly without any GPU hardware.',
};
