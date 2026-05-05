from fastapi import APIRouter
from datetime import datetime
from app.models.schemas import KeepAliveResponse
from app.keepalive import _ping_supabase

router = APIRouter(prefix="/api/v1", tags=["Keep-Alive"])


@router.post("/keepalive", response_model=KeepAliveResponse)
def manual_keepalive():
    """
    Dispara o keep-alive manualmente.
    Útil para testes ou para acionar via cron job externo (ex: UptimeRobot).
    """
    _ping_supabase()
    return KeepAliveResponse(
        message="Keep-alive executado com sucesso.",
        executado_em=datetime.utcnow(),
    )
