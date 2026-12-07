from pathlib import Path
from pydantic_settings import BaseSettings


BASE_DIR = Path(__file__).resolve().parent.parent


class Settings(BaseSettings):
    app_name: str = "TextTrio API"
    app_version: str = "1.0.0"
    cors_origins: list[str] = [
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:5174",
        "http://127.0.0.1:5174",
    ]
    max_text_length: int = 50000
    nltk_data_dir: str = str(BASE_DIR / ".nltk_data")
    languagetool_api_url: str = "https://api.languagetool.org/v2/check"
    languagetool_timeout_sec: float = 5.0


settings = Settings()
