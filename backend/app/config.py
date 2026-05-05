from pydantic_settings import BaseSettings
from functools import lru_cache


class Settings(BaseSettings):
    """Configurações centralizadas da aplicação — carregadas do .env"""

    # Supabase
    supabase_url: str
    supabase_service_key: str
    supabase_anon_key: str

    # App
    app_env: str = "development"
    port: int = 8000

    class Config:
        env_file = ".env"
        env_file_encoding = "utf-8"


@lru_cache()
def get_settings() -> Settings:
    """Retorna instância singleton das configurações (cached)"""
    return Settings()
