from fastapi import APIRouter

from app.schemas.summarize import SummarizeRequest, SummarizeResponse
from app.services.summarize_service import summarize_text

router = APIRouter(prefix="/api", tags=["Text Summarizer"])


@router.post("/summarize", response_model=SummarizeResponse)
def summarize_endpoint(payload: SummarizeRequest) -> SummarizeResponse:
    return summarize_text(text=payload.text, length=payload.length)
