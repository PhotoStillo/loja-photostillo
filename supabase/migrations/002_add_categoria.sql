-- Migração: adiciona coluna categoria à tabela produtos
-- Execute no painel SQL do Supabase: https://app.supabase.com → SQL Editor

ALTER TABLE produtos
  ADD COLUMN IF NOT EXISTS categoria TEXT NOT NULL DEFAULT 'stillo-digital';

-- Índice para filtrar por categoria rapidamente
CREATE INDEX IF NOT EXISTS produtos_categoria_idx ON produtos(categoria);

-- Corrige produtos Photo Stillo que já existam sem categoria
UPDATE produtos
SET categoria = 'photo-stillo'
WHERE categoria = 'stillo-digital'
  AND (
    slug ILIKE '%ensaio%'
    OR slug ILIKE '%workshop%'
    OR slug ILIKE '%altitude%'
    OR slug ILIKE '%photography-business%'
    OR slug ILIKE '%vale-ensaio%'
  );
