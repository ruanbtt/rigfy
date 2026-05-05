from fastapi import APIRouter
from app.models.schemas import HealthResponse
from app.database import test_connection
from app.config import get_settings

router = APIRouter(tags=["Health"])


@router.get("/health", response_model=HealthResponse)
def health_check():
    """
    Verifica o status da API e a conexão com o Supabase.
    Usado por serviços de monitoramento externos.
    """
    settings = get_settings()
    supabase_ok = test_connection()

    return HealthResponse(
        status="ok" if supabase_ok else "degraded",
        supabase_connected=supabase_ok,
        ambiente=settings.app_env,
    )
