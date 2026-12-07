from fastapi import APIRouter

from app.schemas.similarity import SimilarityRequest, SimilarityResponse
from app.services.similarity_service import compare_texts

router = APIRouter(prefix="/api", tags=["Text Similarity"])


@router.post("/similarity", response_model=SimilarityResponse)
def similarity_endpoint(payload: SimilarityRequest) -> SimilarityResponse:
    return compare_texts(text1=payload.text1, text2=payload.text2)
