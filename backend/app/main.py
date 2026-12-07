from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import settings
from app.routers import grammar, similarity, summarize
from app.services.nlp_resources import ensure_nltk_resources, get_stopwords, get_symspell


@asynccontextmanager
async def lifespan(_: FastAPI):
    ensure_nltk_resources()
    get_stopwords()
    get_symspell()
    yield


app = FastAPI(
    title=settings.app_name,
    version=settings.app_version,
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(grammar.router)
app.include_router(summarize.router)
app.include_router(similarity.router)


@app.get("/api/health")
def health_check() -> dict[str, str]:
    return {
        "status": "ok",
        "app": settings.app_name,
        "version": settings.app_version,
        "compute": "cpu-only",
    }
