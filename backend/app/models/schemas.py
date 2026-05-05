from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime


class HardwareInput(BaseModel):
    """Dados de entrada para a estimativa de preço"""
    marca: str = Field(..., examples=["Dell", "Lenovo", "HP"])
    tipo: str = Field(..., examples=["Notebook", "Desktop"])
    cpu_geracao: str = Field(..., examples=["Intel 12ª", "AMD Ryzen 5000"])
    ram_gb: int = Field(..., ge=1, le=256, examples=[8, 16, 32])
    storage_tipo: str = Field(..., examples=["SSD NVMe", "SSD SATA", "HDD"])
    storage_gb: int = Field(..., examples=[256, 512, 1000])
    ano_lancamento: int = Field(..., ge=2010, le=2025)
    estado_conservacao: int = Field(..., ge=1, le=5)
    cidade: Optional[str] = Field(None, examples=["São Paulo", "Curitiba"])


class EstimativaResponse(BaseModel):
    """Resposta da API de estimativa de preço"""
    preco_minimo: float
    preco_medio: float
    preco_maximo: float
    confianca_pct: int
    anuncios_referencia: int
    modelo_versao: str
    gerado_em: datetime


class HealthResponse(BaseModel):
    """Resposta do endpoint de health check"""
    status: str
    supabase_connected: bool
    ambiente: str
    versao: str = "1.0.0"


class KeepAliveResponse(BaseModel):
    """Resposta manual do keep-alive"""
    message: str
    executado_em: datetime
