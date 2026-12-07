from functools import lru_cache
from importlib import resources
from pathlib import Path
import re

import nltk
from nltk.corpus import stopwords
from symspellpy import SymSpell

from app.config import settings


_REQUIRED_NLTK_RESOURCES = (
    ("tokenizers/punkt_tab", "punkt_tab"),
    ("taggers/averaged_perceptron_tagger_eng", "averaged_perceptron_tagger_eng"),
    ("corpora/stopwords", "stopwords"),
)

_WORD_RE = re.compile(r"[A-Za-z0-9]+(?:'[A-Za-z0-9]+)?")


def ensure_nltk_resources() -> None:
    """Ensure local NLTK corpora and taggers are available."""
    nltk_dir = Path(settings.nltk_data_dir)
    nltk_dir.mkdir(parents=True, exist_ok=True)
    nltk_dir_str = str(nltk_dir)
    if nltk_dir_str not in nltk.data.path:
        nltk.data.path.insert(0, nltk_dir_str)

    for resource_path, package_name in _REQUIRED_NLTK_RESOURCES:
        try:
            nltk.data.find(resource_path)
        except LookupError:
            nltk.download(package_name, download_dir=nltk_dir_str, quiet=True)


@lru_cache(maxsize=1)
def get_symspell() -> SymSpell:
    """Load and cache SymSpell dictionary for fast CPU spellchecking."""
    sym_spell = SymSpell(max_dictionary_edit_distance=2, prefix_length=7)
    dict_path = resources.files("symspellpy") / "frequency_dictionary_en_82_765.txt"
    bigram_path = resources.files("symspellpy") / "frequency_bigramdictionary_en_243_342.txt"
    with resources.as_file(dict_path) as path:
        sym_spell.load_dictionary(str(path), term_index=0, count_index=1)
    with resources.as_file(bigram_path) as path:
        sym_spell.load_bigram_dictionary(str(path), term_index=0, count_index=2)
    return sym_spell


@lru_cache(maxsize=1)
def get_stopwords() -> frozenset[str]:
    ensure_nltk_resources()
    return frozenset(stopwords.words("english"))


def split_sentences_with_spans(text: str) -> list[tuple[str, int, int]]:
    """Split text into sentences while preserving exact (start, end) character offsets."""
    ensure_nltk_resources()
    if not text.strip():
        return []
    tokenizer = nltk.data.load("tokenizers/punkt_tab/english.pickle")
    spans: list[tuple[str, int, int]] = []
    for start, end in tokenizer.span_tokenize(text):
        snippet = text[start:end]
        stripped = snippet.strip()
        if not stripped:
            continue
        lead_ws = len(snippet) - len(snippet.lstrip())
        trail_ws = len(snippet) - len(snippet.rstrip())
        adj_start = start + lead_ws
        adj_end = end - trail_ws
        spans.append((text[adj_start:adj_end], adj_start, adj_end))
    return spans


def tokenize_words_with_spans(text: str) -> list[tuple[str, int, int]]:
    """Return word tokens with exact character offsets."""
    return [(m.group(0), m.start(), m.end()) for m in _WORD_RE.finditer(text)]


def count_syllables(word: str) -> int:
    """Estimate syllable count for English readability scoring."""
    cleaned = re.sub(r"[^a-z]", "", word.lower())
    if not cleaned:
        return 0
    if len(cleaned) <= 3:
        return 1
    cleaned = re.sub(r"(?:[^laeiouy]es|ed|[^laeiouy]e)$", "", cleaned)
    cleaned = re.sub(r"^y", "", cleaned)
    vowels = re.findall(r"[aeiouy]{1,2}", cleaned)
    return max(1, len(vowels))


def compute_readability(text: str) -> tuple[float, str, int, int]:
    """Return (flesch_reading_ease, reading_level, word_count, sentence_count)."""
    words = [w for w, _, _ in tokenize_words_with_spans(text)]
    sentences = split_sentences_with_spans(text)
    word_count = len(words)
    sentence_count = max(1, len(sentences)) if word_count > 0 else 0
    if word_count == 0:
        return 0.0, "N/A", 0, 0

    syllables = sum(count_syllables(w) for w in words)
    ease = 206.835 - 1.015 * (word_count / sentence_count) - 84.6 * (syllables / word_count)
    ease = round(max(0.0, min(100.0, ease)), 1)

    if ease >= 80:
        level = "Easy"
    elif ease >= 60:
        level = "Standard"
    elif ease >= 40:
        level = "Fairly Difficult"
    else:
        level = "Difficult"
    return ease, level, word_count, len(sentences)
