-- Loja Photo Stillo — Schema SQL
-- Executar no SQL Editor do Supabase

-- ============================================================
-- PRODUTOS
-- ============================================================
create table if not exists public.produtos (
  id          uuid primary key default gen_random_uuid(),
  slug        text unique not null,
  nome        text not null,
  descricao   text,
  preco       numeric(10,2) not null,
  arquivo_path text,          -- caminho no Supabase Storage bucket "produtos"
  capa_url    text,           -- URL pública da capa
  ativo       boolean not null default true,
  created_at  timestamptz not null default now()
);

-- ============================================================
-- PEDIDOS
-- ============================================================
create table if not exists public.pedidos (
  id               uuid primary key default gen_random_uuid(),
  produto_id       uuid not null references public.produtos(id),
  cliente_nome     text not null,
  cliente_email    text not null,
  cliente_cpf      text not null,
  valor            numeric(10,2) not null,
  status           text not null default 'pendente',
  -- status: pendente | aprovado | cancelado | reembolsado
  mp_payment_id    text,              -- ID do pagamento no MercadoPago
  mp_payment_type  text,              -- pix | credit_card | debit_card | boleto
  mp_qr_code       text,             -- código Pix (copia e cola)
  mp_qr_code_base64 text,            -- QR code em base64 (imagem)
  created_at       timestamptz not null default now(),
  paid_at          timestamptz
);

create index if not exists pedidos_produto_id_idx on public.pedidos(produto_id);
create index if not exists pedidos_cliente_email_idx on public.pedidos(cliente_email);
create index if not exists pedidos_mp_payment_id_idx on public.pedidos(mp_payment_id);
create index if not exists pedidos_status_idx on public.pedidos(status);

-- ============================================================
-- ACESSOS (downloads)
-- ============================================================
create table if not exists public.acessos (
  id             uuid primary key default gen_random_uuid(),
  pedido_id      uuid not null references public.pedidos(id),
  produto_id     uuid not null references public.produtos(id),
  cliente_email  text not null,
  download_count int not null default 0,
  created_at     timestamptz not null default now(),
  last_download  timestamptz
);

create index if not exists acessos_cliente_email_idx on public.acessos(cliente_email);
create index if not exists acessos_pedido_id_idx on public.acessos(pedido_id);

-- ============================================================
-- RLS — Row Level Security
-- ============================================================

-- Produtos: leitura pública dos ativos; escrita só via service_role
alter table public.produtos enable row level security;

create policy "produtos_public_select"
  on public.produtos for select
  using (ativo = true);

-- Pedidos: acesso só via service_role (sem política pública)
alter table public.pedidos enable row level security;

-- Acessos: acesso só via service_role
alter table public.acessos enable row level security;

-- ============================================================
-- STORAGE — bucket para arquivos dos produtos
-- ============================================================
-- Executar separadamente no painel Supabase > Storage:
-- 1. Criar bucket "produtos" como PRIVADO
-- 2. Criar bucket "capas" como PÚBLICO
--
-- Policy para "capas" (leitura pública):
-- insert into storage.policies (name, bucket_id, operation, definition)
-- values ('capas_public_read', 'capas', 'SELECT', 'true');
