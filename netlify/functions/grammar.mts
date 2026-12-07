import { validateTextField, validationError } from "./_shared/nlp.ts";

interface GrammarIssue {
  message: string;
  error_type: string;
  offset: number;
  length: number;
  suggestions: string[];
}

function buildCorrectedText(text: string, issues: GrammarIssue[]): string {
  const sorted = [...issues].sort((a, b) => a.offset - b.offset);
  let out = "";
  let cursor = 0;
  for (const issue of sorted) {
    if (issue.offset < cursor || !issue.suggestions.length) continue;
    out += text.slice(cursor, issue.offset) + issue.suggestions[0];
    cursor = issue.offset + issue.length;
  }
  out += text.slice(cursor);
  return out;
}

function fallbackCheck(text: string): { issues: GrammarIssue[]; corrected_text: string; engine: string } {
  const issues: GrammarIssue[] = [];

  for (const m of text.matchAll(/\b([A-Za-z]+)\s+\1\b/gi)) {
    issues.push({
      message: `Repeated word '${m[1]}'.`,
      error_type: "duplication",
      offset: m.index ?? 0,
      length: m[0].length,
      suggestions: [m[1]],
    });
  }

  for (const m of text.matchAll(/\bi\b/g)) {
    issues.push({
      message: "Personal pronoun 'I' should be capitalized.",
      error_type: "typographical",
      offset: m.index ?? 0,
      length: 1,
      suggestions: ["I"],
    });
  }

  for (const m of text.matchAll(/\b(a)\s+([aeiou][a-z]*)/gi)) {
    const start = m.index ?? 0;
    const rep = m[1] === "A" ? "An" : "an";
    issues.push({
      message: `Use '${rep}' instead of '${m[1]}' before '${m[2]}'.`,
      error_type: "grammar",
      offset: start,
      length: 1,
      suggestions: [rep],
    });
  }

  for (const m of text.matchAll(/\balot\b/gi)) {
    issues.push({
      message: "'alot' is not a standard word; use 'a lot'.",
      error_type: "misspelling",
      offset: m.index ?? 0,
      length: m[0].length,
      suggestions: [m[0][0] === "A" ? "A lot" : "a lot"],
    });
  }

  const deduped: GrammarIssue[] = [];
  let lastEnd = -1;
  for (const item of issues.sort((a, b) => a.offset - b.offset)) {
    if (item.offset < lastEnd) continue;
    deduped.push(item);
    lastEnd = item.offset + item.length;
  }

  return {
    issues: deduped,
    corrected_text: buildCorrectedText(text, deduped),
    engine: "netlify-fallback",
  };
}

export default async (req: Request) => {
  let body: { text?: unknown };
  try {
    body = await req.json();
  } catch {
    return validationError("Invalid JSON request body.");
  }

  const err = validateTextField(body.text, "text");
  if (err) return validationError(err);

  const text = body.text as string;

  try {
    const form = new URLSearchParams({ text, language: "en-US" });
    const ltRes = await fetch("https://api.languagetool.org/v2/check", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: form.toString(),
      signal: AbortSignal.timeout(7000),
    });

    if (!ltRes.ok) throw new Error(`LT HTTP ${ltRes.status}`);
    const data = await ltRes.json();
    const matches = Array.isArray(data.matches) ? data.matches : [];
    const issues: GrammarIssue[] = matches.map((m: any) => ({
      message: String(m.message || "Grammar issue detected."),
      error_type: String(m.rule?.issueType || "grammar"),
      offset: Number(m.offset || 0),
      length: Number(m.length || 0),
      suggestions: Array.isArray(m.replacements)
        ? m.replacements.slice(0, 5).map((r: any) => String(r.value)).filter(Boolean)
        : [],
    }));

    return Response.json({
      issues,
      corrected_text: buildCorrectedText(text, issues),
      issue_count: issues.length,
      engine: "languagetool-api",
    });
  } catch {
    const fb = fallbackCheck(text);
    return Response.json({
      ...fb,
      issue_count: fb.issues.length,
    });
  }
};

export const config = {
  path: "/api/grammar",
  method: ["POST"],
};
