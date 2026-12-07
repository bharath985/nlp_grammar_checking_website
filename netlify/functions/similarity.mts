import {
  extractContentWords,
  validateTextField,
  validationError,
} from "./_shared/nlp.ts";

function tfCosine(words1: string[], words2: string[]): number {
  if (words1.length === 0 || words2.length === 0) return 0;
  const c1 = new Map<string, number>();
  const c2 = new Map<string, number>();
  for (const w of words1) c1.set(w, (c1.get(w) ?? 0) + 1);
  for (const w of words2) c2.set(w, (c2.get(w) ?? 0) + 1);

  let dot = 0;
  let norm1 = 0;
  let norm2 = 0;
  for (const [k, v] of c1.entries()) {
    norm1 += v * v;
    const v2 = c2.get(k);
    if (v2 !== undefined) dot += v * v2;
  }
  for (const v of c2.values()) norm2 += v * v;
  const denom = Math.sqrt(norm1) * Math.sqrt(norm2);
  return denom > 0 ? Math.max(0, Math.min(1, dot / denom)) : 0;
}

function jaccard(words1: string[], words2: string[]): number {
  const s1 = new Set(words1);
  const s2 = new Set(words2);
  if (s1.size === 0 && s2.size === 0) return 1;
  if (s1.size === 0 || s2.size === 0) return 0;
  let inter = 0;
  for (const w of s1) if (s2.has(w)) inter++;
  const union = s1.size + s2.size - inter;
  return union > 0 ? inter / union : 0;
}

export default async (req: Request) => {
  let body: { text1?: unknown; text2?: unknown };
  try {
    body = await req.json();
  } catch {
    return validationError("Invalid JSON request body.");
  }

  const e1 = validateTextField(body.text1, "text1");
  if (e1) return validationError(e1);
  const e2 = validateTextField(body.text2, "text2");
  if (e2) return validationError(e2);

  const text1 = body.text1 as string;
  const text2 = body.text2 as string;

  const words1 = extractContentWords(text1);
  const words2 = extractContentWords(text2);

  const identical = text1.trim() === text2.trim();
  const tfidfScore = identical ? 1 : tfCosine(words1, words2);
  const jaccardScore = identical ? 1 : jaccard(words1, words2);

  const overallPct =
    Math.round(Math.max(0, Math.min(100, (0.6 * tfidfScore + 0.4 * jaccardScore) * 100)) * 100) /
    100;

  let verdict: "Very Similar" | "Somewhat Similar" | "Different" = "Different";
  if (overallPct >= 70) verdict = "Very Similar";
  else if (overallPct >= 30) verdict = "Somewhat Similar";

  const counts1 = new Map<string, number>();
  const counts2 = new Map<string, number>();
  for (const w of words1) counts1.set(w, (counts1.get(w) ?? 0) + 1);
  for (const w of words2) counts2.set(w, (counts2.get(w) ?? 0) + 1);

  const commonWords = [...counts1.keys()]
    .filter((w) => counts2.has(w))
    .sort((a, b) => {
      const diff = (counts2.get(b)! + counts1.get(b)!) - (counts2.get(a)! + counts1.get(a)!);
      return diff !== 0 ? diff : a.localeCompare(b);
    });

  return Response.json({
    tfidf_cosine_similarity: Math.round(tfidfScore * 10000) / 10000,
    jaccard_similarity: Math.round(jaccardScore * 10000) / 10000,
    overall_similarity_percentage: overallPct,
    verdict,
    common_words: commonWords,
  });
};

export const config = {
  path: "/api/similarity",
  method: ["POST"],
};
