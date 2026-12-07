from functools import lru_cache
import re

import language_tool_python
from symspellpy import Verbosity

from app.schemas.grammar import GrammarIssue, GrammarResponse
from app.services.nlp_resources import (
    get_symspell,
    tokenize_words_with_spans,
)


@lru_cache(maxsize=1)
def _get_language_tool() -> tuple[language_tool_python.LanguageTool, str]:
    """Initialize LanguageTool locally if Java >=17 is present, else use remote LT v2 API."""
    try:
        tool = language_tool_python.LanguageTool("en-US")
        return tool, "language_tool_python (local)"
    except (SystemError, ModuleNotFoundError, OSError):
        tool = language_tool_python.LanguageTool(
            "en-US",
            remote_server="https://api.languagetool.org",
        )
        return tool, "language_tool_python (remote)"


def _offline_fallback_grammar(text: str) -> GrammarResponse:
    """Lightweight offline fallback if remote LanguageTool server is unreachable."""
    sym_spell = get_symspell()
    issues: list[GrammarIssue] = []

    for m in re.finditer(r"\b([A-Za-z]+)\s+\1\b", text, re.IGNORECASE):
        issues.append(
            GrammarIssue(
                message=f"Possible typo: repeated word '{m.group(1)}'.",
                error_type="duplication",
                offset=m.start(),
                length=m.end() - m.start(),
                suggestions=[m.group(1)],
            )
        )

    for word, start, end in tokenize_words_with_spans(text):
        if len(word) <= 1 or word.isupper() or any(ch.isdigit() for ch in word):
            continue
        lower = word.lower()
        if sym_spell.lookup(lower, Verbosity.TOP, max_edit_distance=0):
            continue
        matches = sym_spell.lookup(lower, Verbosity.CLOSEST, max_edit_distance=2)
        suggestions = []
        for item in matches[:5]:
            rep = item.term.capitalize() if word[0].isupper() else item.term
            if rep != word and rep not in suggestions:
                suggestions.append(rep)
        if suggestions:
            issues.append(
                GrammarIssue(
                    message=f"Possible spelling mistake found: '{word}'.",
                    error_type="misspelling",
                    offset=start,
                    length=end - start,
                    suggestions=suggestions,
                )
            )

    issues.sort(key=lambda i: i.offset)
    parts: list[str] = []
    cursor = 0
    for issue in issues:
        if issue.offset < cursor or not issue.suggestions:
            continue
        parts.append(text[cursor : issue.offset])
        parts.append(issue.suggestions[0])
        cursor = issue.offset + issue.length
    parts.append(text[cursor:])

    return GrammarResponse(
        issues=issues,
        corrected_text="".join(parts),
        issue_count=len(issues),
        engine="offline-fallback",
    )


def check_grammar(text: str) -> GrammarResponse:
    """Check grammar and spelling using language_tool_python with safe fallback."""
    try:
        tool, engine_name = _get_language_tool()
        matches = tool.check(text)
        corrected = language_tool_python.utils.correct(text, matches)
        issues = [
            GrammarIssue(
                message=m.message,
                error_type=getattr(m, "rule_issue_type", None) or "grammar",
                offset=int(m.offset),
                length=int(m.error_length),
                suggestions=list(m.replacements[:5]),
            )
            for m in matches
        ]
        return GrammarResponse(
            issues=issues,
            corrected_text=corrected,
            issue_count=len(issues),
            engine=engine_name,
        )
    except Exception:
        return _offline_fallback_grammar(text)
