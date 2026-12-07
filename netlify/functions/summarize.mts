import {
  extractContentWords,
  splitSentences,
  tokenizeWords,
  validateTextField,
  validationError,
} from "./_shared/nlp.ts";

const LENGTH_RATIOS: Record<string, number> = {
  short: 0.25,
  medium: 0.45,
  long: 0.70,
};

function sentenceTfVectors(sentences: string[]): Map<string, number>[] {
  return sentences.map((sent) => {
    const tokens = extractContentWords(sent);
    const counts = new Map<string, number>();
    for (const t of tokens) counts.set(t, (counts.get(t) ?? 0) + 1);
    let norm = 0;
    for (const v of counts.values()) norm += v * v;
    norm = Math.sqrt(norm) || 1;
    for (const [k, v] of counts.entries()) counts.set(k, v / norm);
    return counts;
  });
}

function dotMap(a: Map<string, number>, b: Map<string, number>): number {
  let sum = 0;
  for (const [k, v] of a.entries()) {
    const bv = b.get(k);
    if (bv !== undefined) sum += v * bv;
  }
  return sum;
}

function textRankScores(sentences: string[]): number[] {
  const n = sentences.length;
  if (n <= 1) return sentences.map(() => 1);
  const vecs = sentenceTfVectors(sentences);
  const sim: number[][] = Array.from({ length: n }, () => Array(n).fill(0));
  const rowSum: number[] = Array(n).fill(0);

  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) {
      const s = dotMap(vecs[i], vecs[j]);
      sim[i][j] = s;
      sim[j][i] = s;
      rowSum[i] += s;
      rowSum[j] += s;
    }
  }

  let scores = Array(n).fill(1 / n);
  const damping = 0.85;
  for (let iter = 0; iter < 30; iter++) {
    const next = Array(n).fill((1 - damping) / n);
    for (let j = 0; j < n; j++) {
      for (let i = 0; i < n; i++) {
        const w = rowSum[i] > 0 ? sim[i][j] / rowSum[i] : 1 / n;
        next[j] += damping * w * scores[i];
      }
    }
    scores = next;
  }
  return scores;
}

export default async (req: Request) => {
  let body: { text?: unknown; length?: unknown };
  try {
    body = await req.json();
  } catch {
    return validationError("Invalid JSON request body.");
  }

  const err = validateTextField(body.text, "text");
  if (err) return validationError(err);

  const length = typeof body.length === "string" ? body.length : "medium";
  if (!(length in LENGTH_RATIOS)) {
    return validationError("length must be 'short', 'medium', or 'long'.");
  }

  const text = body.text as string;
  const originalWords = tokenizeWords(text).length;
  const sentences = splitSentences(text);
  const n = sentences.length;

  if (n === 0) {
    return Response.json({
      summary: "",
      length,
      original_word_count: originalWords,
      summary_word_count: 0,
      compression_ratio: 0,
      reduction_percentage: 0,
    });
  }

  let target = Math.max(1, Math.min(n, Math.ceil(n * LENGTH_RATIOS[length])));
  if (length === "short" && n >= 3 && target === n) target = n - 1;

  const scores = textRankScores(sentences);
  const topIndices = scores
    .map((score, idx) => ({ score, idx }))
    .sort((a, b) => b.score - a.score)
    .slice(0, target)
    .map((item) => item.idx)
    .sort((a, b) => a - b);

  const summary = topIndices.map((idx) => sentences[idx]).join(" ").trim();
  const summaryWords = tokenizeWords(summary).length;
  const compressionRatio =
    originalWords > 0 ? Math.round((summaryWords / originalWords) * 1000) / 1000 : 0;
  const reductionPct =
    originalWords > 0
      ? Math.round(Math.max(0, (1 - summaryWords / originalWords) * 100) * 10) / 10
      : 0;

  return Response.json({
    summary,
    length,
    original_word_count: originalWords,
    summary_word_count: summaryWords,
    compression_ratio: compressionRatio,
    reduction_percentage: reductionPct,
  });
};

export const config = {
  path: "/api/summarize",
  method: ["POST"],
};
