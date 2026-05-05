"""
PrecificaTech — Backend API
FastAPI + Supabase + APScheduler Keep-Alive
"""

import logging
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import get_settings
from app.keepalive import start_keepalive_scheduler, stop_keepalive_scheduler
from app.routers import health, estimativas, keepalive

# Configuração de logging
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s — %(message)s",
    datefmt="%Y-%m-%d %H:%M:%S",
)
logger = logging.getLogger(__name__)


@asynccontextmanager
async def lifespan(app: FastAPI):
    """
    Ciclo de vida da aplicação:
    - Startup: inicia o scheduler de keep-alive e testa conexão com Supabase.
    - Shutdown: encerra o scheduler de forma limpa.
    """
    logger.info("🚀 Iniciando PrecificaTech API...")
    start_keepalive_scheduler()
    yield
    logger.info("🛑 Encerrando PrecificaTech API...")
    stop_keepalive_scheduler()


settings = get_settings()

app = FastAPI(
    title="PrecificaTech API",
    description="API de estimativa de preços de hardware usados com IA",
    version="1.0.0",
    lifespan=lifespan,
)

# CORS — permite o frontend consumir a API
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Restringir ao domínio do frontend em produção
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Registro das rotas
app.include_router(health.router)
app.include_router(estimativas.router)
app.include_router(keepalive.router)


@app.get("/")
def root():
    return {
        "app": "PrecificaTech API",
        "versao": "1.0.0",
        "status": "online",
        "docs": "/docs",
    }
