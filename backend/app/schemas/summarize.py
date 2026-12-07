from typing import Literal
from pydantic import BaseModel, Field, field_validator


class SummarizeRequest(BaseModel):
    text: str = Field(..., min_length=1, max_length=50000)
    length: Literal["short", "medium", "long"] = "medium"

    @field_validator("text")
    @classmethod
    def text_must_not_be_blank(cls, value: str) -> str:
        if not value.strip():
            raise ValueError("Input text must not be blank.")
        return value


class SummarizeResponse(BaseModel):
    summary: str
    length: Literal["short", "medium", "long"]
    original_word_count: int
    summary_word_count: int
    compression_ratio: float
    reduction_percentage: float
