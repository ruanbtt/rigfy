#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Script de setup -- testa conexao com Supabase e valida keep-alive.
Execute: python setup_db.py
"""

import sys
import os
sys.stdout.reconfigure(encoding="utf-8")
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from dotenv import load_dotenv
load_dotenv()

from app.database import test_connection
from app.keepalive import _ping_supabase


def main():
    print("=" * 50)
    print("  PrecificaTech -- Setup do Banco de Dados")
    print("=" * 50)

    print("\n[CONECTANDO] Testando conexao com Supabase...")
    if test_connection():
        print("[OK] Conexao estabelecida com sucesso!\n")
    else:
        print("[ERRO] Falha na conexao. Verifique o .env e tente novamente.")
        sys.exit(1)

    print("[PING] Executando keep-alive inicial...")
    _ping_supabase()

    print("\n[CONCLUIDO] Setup finalizado!")
    print("   Agora execute: uvicorn main:app --reload")


if __name__ == "__main__":
    main()
