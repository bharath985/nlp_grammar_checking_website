from fastapi import APIRouter

from app.schemas.grammar import GrammarRequest, GrammarResponse
from app.services.grammar_service import check_grammar

router = APIRouter(prefix="/api", tags=["Grammar Checker"])


@router.post("/grammar", response_model=GrammarResponse)
def grammar_endpoint(payload: GrammarRequest) -> GrammarResponse:
    return check_grammar(payload.text)
