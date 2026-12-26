-- Migração 003: reconstrução do admin (preço promocional, estoque e vendas)
-- Execute no painel SQL do Supabase: https://app.supabase.com → SQL Editor
-- ANTES de publicar o código novo. É aditiva: só adiciona colunas.

-- ============================================================
-- PRODUTOS: preço promocional e estoque
-- ============================================================
-- preco_promocional: quando preenchido e menor que `preco`, é o preço
-- cobrado na loja pública. NULL = sem promoção.
ALTER TABLE produtos
  ADD COLUMN IF NOT EXISTS preco_promocional NUMERIC(10,2);

-- estoque: quantidade disponível. NULL = sem controle de estoque
-- (produto digital ilimitado). 0 = esgotado (loja bloqueia a compra
-- e o webhook baixa 1 a cada pagamento aprovado).
ALTER TABLE produtos
  ADD COLUMN IF NOT EXISTS estoque INTEGER;

-- ============================================================
-- PEDIDOS: taxa e líquido do Mercado Pago
-- ============================================================
-- mp_taxa: soma dos fee_details do pagamento (taxa cobrada pelo MP).
-- mp_liquido: net_received_amount (quanto cai na conta).
-- Preenchidos pelo webhook quando o pagamento é aprovado.
-- Pedidos antigos ficam NULL (o admin mostra "—").
ALTER TABLE pedidos
  ADD COLUMN IF NOT EXISTS mp_taxa NUMERIC(10,2);

ALTER TABLE pedidos
  ADD COLUMN IF NOT EXISTS mp_liquido NUMERIC(10,2);
