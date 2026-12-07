from collections import Counter

from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

from app.schemas.similarity import SimilarityResponse
from app.services.nlp_resources import get_stopwords, tokenize_words_with_spans


def _content_words(text: str) -> list[str]:
    stops = get_stopwords()
    all_words = [w.lower() for w, _, _ in tokenize_words_with_spans(text)]
    filtered = [w for w in all_words if w not in stops]
    return filtered or all_words


def _tfidf_cosine(text1: str, text2: str) -> float:
    # For pairwise comparison (N=2), disable corpus IDF so shared terms aren't down-weighted.
    try:
        vectorizer = TfidfVectorizer(stop_words="english", use_idf=False)
        matrix = vectorizer.fit_transform([text1, text2])
        if matrix.shape[1] == 0:
            raise ValueError("Empty vocabulary after stopword filtering")
    except ValueError:
        try:
            vectorizer = TfidfVectorizer(stop_words=None, use_idf=False)
            matrix = vectorizer.fit_transform([text1, text2])
        except ValueError:
            return 0.0
    score = float(cosine_similarity(matrix[0:1], matrix[1:2])[0, 0])
    return max(0.0, min(1.0, score))


def _jaccard(words1: list[str], words2: list[str]) -> float:
    set1, set2 = set(words1), set(words2)
    if not set1 and not set2:
        return 1.0
    if not set1 or not set2:
        return 0.0
    return len(set1 & set2) / len(set1 | set2)


def compare_texts(text1: str, text2: str) -> SimilarityResponse:
    """Compare two texts using scikit-learn TF-IDF cosine and Jaccard similarity."""
    words1 = _content_words(text1)
    words2 = _content_words(text2)

    if text1.strip() == text2.strip():
        tfidf_score = 1.0
        jaccard_score = 1.0
    else:
        tfidf_score = _tfidf_cosine(text1, text2)
        jaccard_score = _jaccard(words1, words2)

    overall_pct = round(max(0.0, min(100.0, ((0.6 * tfidf_score) + (0.4 * jaccard_score)) * 100)), 2)

    if overall_pct >= 70.0:
        verdict = "Very Similar"
    elif overall_pct >= 30.0:
        verdict = "Somewhat Similar"
    else:
        verdict = "Different"

    counts1 = Counter(words1)
    counts2 = Counter(words2)
    common = sorted(
        set(counts1) & set(counts2),
        key=lambda w: (-(counts1[w] + counts2[w]), w),
    )

    return SimilarityResponse(
        tfidf_cosine_similarity=round(tfidf_score, 4),
        jaccard_similarity=round(jaccard_score, 4),
        overall_similarity_percentage=overall_pct,
        verdict=verdict,
        common_words=common,
    )
