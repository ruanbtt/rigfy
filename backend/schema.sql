-- ============================================================
-- PrecificaTech — Schema do Banco de Dados (Supabase/Postgres)
-- Rode este arquivo no SQL Editor do Supabase
-- ============================================================


-- Tabela: estimativas
-- Armazena o histórico de estimativas de preço geradas pela IA
CREATE TABLE IF NOT EXISTS estimativas (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    hardware_spec JSONB NOT NULL,
    preco_min NUMERIC(10, 2) NOT NULL,
    preco_medio NUMERIC(10, 2) NOT NULL,
    preco_max NUMERIC(10, 2) NOT NULL,
    confianca_pct INTEGER NOT NULL,
    modelo_versao TEXT DEFAULT 'v0.1',
    gerado_em TIMESTAMPTZ DEFAULT now()
);

-- Índice para buscas rápidas por usuário
CREATE INDEX IF NOT EXISTS idx_estimativas_user_id ON estimativas(user_id);
CREATE INDEX IF NOT EXISTS idx_estimativas_gerado_em ON estimativas(gerado_em DESC);

-- RLS: usuários só veem suas próprias estimativas
ALTER TABLE estimativas ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Usuários podem ver apenas suas estimativas"
    ON estimativas FOR SELECT
    USING (auth.uid() = user_id);

CREATE POLICY "Usuários podem inserir suas estimativas"
    ON estimativas FOR INSERT
    WITH CHECK (auth.uid() = user_id);


-- Tabela: keep_alive
-- Usada pelo sistema automático para manter o banco ativo
CREATE TABLE IF NOT EXISTS keep_alive (
    id SERIAL PRIMARY KEY,
    pinged_at TIMESTAMPTZ DEFAULT now()
);

-- Sem RLS — só o backend (service_role) acessa esta tabela
-- Limpar registros antigos automaticamente (manter apenas os últimos 30)
CREATE OR REPLACE FUNCTION trim_keepalive_log()
RETURNS TRIGGER AS $$
BEGIN
    DELETE FROM keep_alive
    WHERE id NOT IN (
        SELECT id FROM keep_alive
        ORDER BY pinged_at DESC
        LIMIT 30
    );
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_trim_keepalive
    AFTER INSERT ON keep_alive
    EXECUTE FUNCTION trim_keepalive_log();
