from supabase import create_client, Client
from app.config import get_settings
import logging

logger = logging.getLogger(__name__)

_supabase_client: Client | None = None


def get_supabase() -> Client:
    """
    Retorna o cliente Supabase singleton.
    Usa a service_role_key para operações do backend (ignora RLS).
    """
    global _supabase_client

    if _supabase_client is None:
        settings = get_settings()
        _supabase_client = create_client(
            settings.supabase_url,
            settings.supabase_service_key,
        )
        logger.info("✅ Conexão com Supabase estabelecida com sucesso.")

    return _supabase_client


def test_connection() -> bool:
    """
    Testa a conexão com o Supabase usando a API REST.
    Funciona mesmo antes das tabelas serem criadas.
    """
    try:
        client = get_supabase()
        # Usa a API de auth para validar a conexão (não depende de tabelas)
        client.auth.get_session()
        logger.info("Teste de conexao OK.")
        return True
    except Exception as e:
        logger.error(f"Falha no teste de conexao: {e}")
        return False
