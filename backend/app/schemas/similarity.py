from typing import Literal
from pydantic import BaseModel, Field, field_validator


class SimilarityRequest(BaseModel):
    text1: str = Field(..., min_length=1, max_length=50000)
    text2: str = Field(..., min_length=1, max_length=50000)

    @field_validator("text1", "text2")
    @classmethod
    def text_must_not_be_blank(cls, value: str) -> str:
        if not value.strip():
            raise ValueError("Both text1 and text2 must not be blank.")
        return value


class SimilarityResponse(BaseModel):
    tfidf_cosine_similarity: float
    jaccard_similarity: float
    overall_similarity_percentage: float
    verdict: Literal["Very Similar", "Somewhat Similar", "Different"]
    common_words: list[str]
