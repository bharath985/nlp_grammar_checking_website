import math
from typing import Literal

from sumy.nlp.stemmers import Stemmer
from sumy.nlp.tokenizers import Tokenizer
from sumy.parsers.plaintext import PlaintextParser
from sumy.summarizers.text_rank import TextRankSummarizer
from sumy.utils import get_stop_words

from app.schemas.summarize import SummarizeResponse
from app.services.nlp_resources import ensure_nltk_resources, tokenize_words_with_spans


_LENGTH_RATIOS = {
    "short": 0.25,
    "medium": 0.45,
    "long": 0.70,
}


def _target_sentence_count(total_sentences: int, length: Literal["short", "medium", "long"]) -> int:
    if total_sentences <= 1:
        return total_sentences
    ratio = _LENGTH_RATIOS[length]
    count = max(1, min(total_sentences, math.ceil(total_sentences * ratio)))
    if length == "short" and total_sentences >= 3 and count == total_sentences:
        count = total_sentences - 1
    return count


def summarize_text(
    text: str,
    length: Literal["short", "medium", "long"] = "medium",
) -> SummarizeResponse:
    """Summarize text using sumy TextRank extractive summarization."""
    ensure_nltk_resources()

    original_words = len(tokenize_words_with_spans(text))
    parser = PlaintextParser.from_string(text, Tokenizer("english"))
    total_sentences = len(parser.document.sentences)

    if total_sentences == 0:
        return SummarizeResponse(
            summary="",
            length=length,
            original_word_count=original_words,
            summary_word_count=0,
            compression_ratio=0.0,
            reduction_percentage=0.0,
        )

    sentence_count = _target_sentence_count(total_sentences, length)
    summarizer = TextRankSummarizer(Stemmer("english"))
    summarizer.stop_words = get_stop_words("english")

    selected_sentences = summarizer(parser.document, sentence_count)
    summary = " ".join(str(sentence).strip() for sentence in selected_sentences).strip()
    summary_words = len(tokenize_words_with_spans(summary))

    compression_ratio = (
        round(summary_words / original_words, 3) if original_words > 0 else 0.0
    )
    reduction_percentage = (
        round(max(0.0, (1.0 - (summary_words / original_words)) * 100), 1)
        if original_words > 0
        else 0.0
    )

    return SummarizeResponse(
        summary=summary,
        length=length,
        original_word_count=original_words,
        summary_word_count=summary_words,
        compression_ratio=compression_ratio,
        reduction_percentage=reduction_percentage,
    )
