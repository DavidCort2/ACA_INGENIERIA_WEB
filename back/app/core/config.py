from functools import lru_cache
from pathlib import Path

from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict

BACKEND_DIR = Path(__file__).resolve().parents[2]


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=BACKEND_DIR / ".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )

    database_url: str = Field(alias="DATABASE_URL")
    jwt_secret_key: str = Field(min_length=32, alias="JWT_SECRET_KEY")
    access_token_expire_minutes: int = Field(
        default=30,
        ge=1,
        le=1440,
        alias="ACCESS_TOKEN_EXPIRE_MINUTES",
    )
    app_name: str = "Inventario tecnológico"


@lru_cache
def get_settings() -> Settings:
    return Settings()
