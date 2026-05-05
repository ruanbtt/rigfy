"""
Router de estimativas de preço.
Por enquanto usa lógica placeholder — será substituído pelo modelo de ML.
"""

import random
from datetime import datetime
from fastapi import APIRouter, HTTPException
from app.models.schemas import HardwareInput, EstimativaResponse
from app.database import get_supabase
import logging

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/api/v1", tags=["Estimativas"])


def _calcular_preco_base(dados: HardwareInput) -> float:
    """
    Cálculo placeholder de preço base.
    Será substituído pela inferência do modelo de ML treinado.
    """
    preco = 500.0

    # Ajuste por RAM
    preco += dados.ram_gb * 40

    # Ajuste por storage
    preco += dados.storage_gb * 0.4

    # Ajuste por tipo de storage
    multiplicadores_storage = {"SSD NVMe": 1.3, "SSD SATA": 1.1, "HDD": 0.9}
    preco *= multiplicadores_storage.get(dados.storage_tipo, 1.0)

    # Ajuste por geração de CPU (Intel)
    if "14ª" in dados.cpu_geracao:
        preco *= 1.5
    elif "13ª" in dados.cpu_geracao:
        preco *= 1.4
    elif "12ª" in dados.cpu_geracao:
        preco *= 1.3
    elif "11ª" in dados.cpu_geracao:
        preco *= 1.2
    elif "10ª" in dados.cpu_geracao:
        preco *= 1.1
    elif "Ryzen 7000" in dados.cpu_geracao:
        preco *= 1.45
    elif "Ryzen 5000" in dados.cpu_geracao:
        preco *= 1.3
    elif "Ryzen 3000" in dados.cpu_geracao:
        preco *= 1.1

    # Depreciação por ano
    anos = 2025 - dados.ano_lancamento
    preco *= max(0.4, 1.0 - (anos * 0.1))

    # Estado de conservação (1–5)
    preco *= 0.6 + (dados.estado_conservacao * 0.08)

    # Marcas premium
    if dados.marca in ["Apple", "Dell"]:
        preco *= 1.2
    elif dados.marca in ["Lenovo", "HP", "Asus"]:
        preco *= 1.05

    return round(preco, 2)


@router.post("/estimar-preco", response_model=EstimativaResponse)
def estimar_preco(dados: HardwareInput):
    """
    Recebe os dados do hardware e retorna a estimativa de preço de mercado.
    """
    try:
        preco_medio = _calcular_preco_base(dados)
        margem = preco_medio * 0.15

        return EstimativaResponse(
            preco_minimo=round(preco_medio - margem, 2),
            preco_medio=preco_medio,
            preco_maximo=round(preco_medio + margem, 2),
            confianca_pct=random.randint(65, 92),   # placeholder até o modelo real
            anuncios_referencia=random.randint(40, 200),
            modelo_versao="v0.1-placeholder",
            gerado_em=datetime.utcnow(),
        )
    except Exception as e:
        logger.error(f"Erro ao calcular estimativa: {e}")
        raise HTTPException(status_code=500, detail="Erro interno ao calcular a estimativa.")
