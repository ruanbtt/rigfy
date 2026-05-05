"""
Sistema de Keep-Alive para o Supabase.

O Supabase pausa projetos gratuitos após 7 dias sem atividade.
Este módulo agenda uma query automática a cada 6 dias para
manter o banco sempre ativo.
"""

import logging
from datetime import datetime

from apscheduler.schedulers.background import BackgroundScheduler
from apscheduler.triggers.interval import IntervalTrigger

from app.database import get_supabase

logger = logging.getLogger(__name__)

# Instância global do scheduler
_scheduler: BackgroundScheduler | None = None


def _ping_supabase() -> None:
    """
    Executa uma query leve no Supabase para evitar a pausa automática.
    Chamada automaticamente pelo scheduler a cada 6 dias.
    """
    timestamp = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    try:
        client = get_supabase()

        # Insere um registro de ping na tabela keep_alive
        client.table("keep_alive").insert({"pinged_at": datetime.utcnow().isoformat()}).execute()

        logger.info(f"🟢 [{timestamp}] Keep-alive executado com sucesso.")
    except Exception as e:
        logger.warning(
            f"⚠️  [{timestamp}] Tabela keep_alive não encontrada, "
            f"usando fallback SELECT... Erro: {e}"
        )
        # Fallback: tenta qualquer query que forçe atividade no banco
        try:
            client = get_supabase()
            client.rpc("version").execute()
            logger.info(f"🟢 [{timestamp}] Keep-alive (fallback RPC) executado com sucesso.")
        except Exception as e2:
            logger.error(f"❌ [{timestamp}] Keep-alive falhou completamente: {e2}")


def start_keepalive_scheduler() -> None:
    """
    Inicia o agendador em background.
    - Executa imediatamente ao iniciar para validar conexão.
    - Depois repete a cada 6 dias (144 horas).
    """
    global _scheduler

    if _scheduler is not None and _scheduler.running:
        logger.warning("Scheduler já está rodando. Ignorando nova inicialização.")
        return

    _scheduler = BackgroundScheduler(timezone="America/Sao_Paulo")

    _scheduler.add_job(
        func=_ping_supabase,
        trigger=IntervalTrigger(days=6),
        id="supabase_keepalive",
        name="Supabase Keep-Alive (a cada 6 dias)",
        replace_existing=True,
    )

    _scheduler.start()
    logger.info("⏰ Scheduler de keep-alive iniciado — próxima execução em 6 dias.")

    # Executa imediatamente para validar a conexão na inicialização
    logger.info("🔌 Executando keep-alive inicial para validar conexão...")
    _ping_supabase()


def stop_keepalive_scheduler() -> None:
    """Para o scheduler de forma segura no shutdown da aplicação."""
    global _scheduler

    if _scheduler and _scheduler.running:
        _scheduler.shutdown(wait=False)
        logger.info("🔴 Scheduler de keep-alive encerrado.")
