# CLAUDE.md — Loja Photo Stillo

## O que é este projeto
Plataforma de vendas online da Photo Stillo — 100% própria, sem dependência de Kiwify/Hotmart.
Anderson cadastra produtos (presets, packs, cursos), a plataforma gera links de venda, processa pagamentos e entrega os arquivos automaticamente.

## Stack
- **Frontend/Backend:** Next.js 15 (App Router) + TypeScript + Tailwind CSS
- **Banco de dados:** Supabase (PostgreSQL + Storage + Auth)
- **Pagamento:** MercadoPago (Pix, cartão até 12x, boleto)
- **E-mail transacional:** Resend
- **Deploy:** Vercel
- **Domínio:** loja.photostillo.com.br

## Módulos a construir
1. **Painel Admin** (`/admin`) — só Anderson acessa (login Supabase Auth)
   - Cadastrar/editar/remover produtos
   - Ver pedidos e receita
   - Exportar lista de clientes

2. **Página de produto** (`/p/[slug]`) — cliente acessa pelo link do anúncio
   - Foto de capa, título, descrição, preview de amostra
   - Depoimentos, preço, parcelamento
   - Botão → checkout

3. **Checkout** (integrado na página do produto)
   - Nome, e-mail, CPF
   - Pix (QR Code), Cartão, Boleto
   - Aceite de Política de Privacidade (LGPD)

4. **Webhook MercadoPago** (`/api/webhook/mercadopago`)
   - Confirma pagamento
   - Libera acesso no banco
   - Envia e-mail com link de download (Resend)

5. **Área do cliente** (`/minha-conta`)
   - Login com e-mail da compra
   - Lista de produtos comprados
   - Botão de download (URL assinada Supabase, expira 24h)

## Variáveis de ambiente necessárias
```
# Supabase
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=

# MercadoPago
MP_ACCESS_TOKEN=
MP_WEBHOOK_SECRET=

# Resend (e-mail)
RESEND_API_KEY=
EMAIL_FROM=loja@photostillo.com.br

# Admin
ADMIN_EMAIL=contato@photostillo.com.br
```

## Design
- Paleta da Photo Stillo: `#F2EDE8` (fundo), `#1A1A18` (texto), `#B85C38` (destaque)
- Fontes: Playfair Display (títulos) + DM Sans (corpo)
- Estilo editorial minimalista — seguir `DESIGN.md` da Photo Stillo
- Mobile-first obrigatório (375px)

## LGPD
- Dados de cartão NUNCA passam pelo servidor (SDK MercadoPago direto no browser)
- Arquivos servidos via URL assinada com expiração de 24h
- Política de privacidade específica para e-commerce
- Log de acesso aos downloads

## Regras de desenvolvimento
- Nunca hardcodar credenciais — sempre `.env.local`
- Webhook MercadoPago deve validar a assinatura antes de processar
- Testar pagamento com credenciais de SANDBOX antes de ir para produção
- Deploy só na Vercel (não usar editor web para código grande)
- Seguir skill `deploy-sites` para configurar domínio no Cloudflare

## Agente responsável
Nanato (`/nanato`) — especialista em sites e sistemas premium.
Acionar com: "Nanato, continua a construção da loja"
