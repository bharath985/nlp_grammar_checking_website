from pydantic import BaseModel, Field, field_validator


class GrammarRequest(BaseModel):
    text: str = Field(..., min_length=1, max_length=50000)

    @field_validator("text")
    @classmethod
    def text_must_not_be_blank(cls, value: str) -> str:
        if not value.strip():
            raise ValueError("Input text must not be blank.")
        return value


class GrammarIssue(BaseModel):
    message: str
    error_type: str
    offset: int
    length: int
    suggestions: list[str] = Field(default_factory=list)


class GrammarResponse(BaseModel):
    issues: list[GrammarIssue]
    corrected_text: str
    issue_count: int
    engine: str
