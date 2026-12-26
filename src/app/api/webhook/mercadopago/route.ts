import { NextRequest, NextResponse } from "next/server";
import { connection } from "next/server";
import { createHmac } from "crypto";
import { MercadoPagoConfig, Payment } from "mercadopago";
import { createServiceClient } from "@/lib/supabase/server";
import { Resend } from "resend";

function getMp() {
  return new MercadoPagoConfig({ accessToken: process.env.MP_ACCESS_TOKEN! });
}

function getResend() {
  return new Resend(process.env.RESEND_API_KEY!);
}

function verificarAssinatura(request: NextRequest, corpo: string): boolean {
  const secret = process.env.MP_WEBHOOK_SECRET;
  if (!secret) return true; // Em dev sem secret configurado, aceita tudo

  const xSignature = request.headers.get("x-signature");
  const xRequestId = request.headers.get("x-request-id");

  if (!xSignature || !xRequestId) return false;

  const partes = xSignature.split(",");
  const ts = partes.find((p) => p.startsWith("ts="))?.split("=")[1];
  const v1 = partes.find((p) => p.startsWith("v1="))?.split("=")[1];

  if (!ts || !v1) return false;

  const manifesto = `id:${xRequestId};request-id:${xRequestId};ts:${ts};`;
  const hash = createHmac("sha256", secret).update(manifesto).digest("hex");

  return hash === v1;
}

export async function POST(request: NextRequest) {
  await connection();
  const corpo = await request.text();

  if (!verificarAssinatura(request, corpo)) {
    return NextResponse.json({ erro: "Assinatura inválida" }, { status: 401 });
  }

  let evento: { type?: string; data?: { id?: string } };
  try {
    evento = JSON.parse(corpo);
  } catch {
    return NextResponse.json({ erro: "JSON inválido" }, { status: 400 });
  }

  // MercadoPago envia type "payment" para notificações de pagamento
  if (evento.type !== "payment" || !evento.data?.id) {
    return NextResponse.json({ ok: true });
  }

  const paymentApi = new Payment(getMp());
  const pagamento = await paymentApi.get({ id: evento.data.id });

  if (pagamento.status !== "approved") {
    // Atualiza status se for cancelado/rejeitado
    if (["cancelled", "rejected"].includes(pagamento.status ?? "")) {
      const supabase = createServiceClient();
      await supabase
        .from("pedidos")
        .update({ status: "cancelado" })
        .eq("mp_payment_id", String(pagamento.id));
    }
    return NextResponse.json({ ok: true });
  }

  const supabase = createServiceClient();

  // Busca o pedido pelo mp_payment_id
  const { data: pedido, error } = await supabase
    .from("pedidos")
    .select(`*, produto:produtos(id, nome, slug, arquivo_path, estoque)`)
    .eq("mp_payment_id", String(pagamento.id))
    .single();

  if (error || !pedido) {
    return NextResponse.json({ erro: "Pedido não encontrado" }, { status: 404 });
  }

  // Taxa do Mercado Pago (soma dos fee_details) e valor líquido recebido
  const mpTaxa =
    pagamento.fee_details?.reduce((s, f) => s + (Number(f.amount) || 0), 0) ?? null;
  const mpLiquido =
    pagamento.transaction_details?.net_received_amount != null
      ? Number(pagamento.transaction_details.net_received_amount)
      : null;

  // Já processado — idempotência.
  // (Cartão aprova direto no checkout; aqui só completamos taxa/líquido se faltarem.)
  if (pedido.status === "aprovado") {
    if (pedido.mp_taxa == null && (mpTaxa != null || mpLiquido != null)) {
      await supabase
        .from("pedidos")
        .update({ mp_taxa: mpTaxa, mp_liquido: mpLiquido })
        .eq("id", pedido.id);
    }
    return NextResponse.json({ ok: true });
  }

  // Marca pedido como aprovado, gravando taxa e líquido do MP
  await supabase
    .from("pedidos")
    .update({
      status: "aprovado",
      paid_at: new Date().toISOString(),
      mp_taxa: mpTaxa,
      mp_liquido: mpLiquido,
    })
    .eq("id", pedido.id);

  // Baixa de estoque (só quando o produto tem controle de estoque)
  if (pedido.produto?.estoque != null) {
    await supabase
      .from("produtos")
      .update({ estoque: Math.max(0, pedido.produto.estoque - 1) })
      .eq("id", pedido.produto_id);
  }

  // Registra acesso
  await supabase.from("acessos").insert({
    pedido_id: pedido.id,
    produto_id: pedido.produto_id,
    cliente_email: pedido.cliente_email,
  });

  // Liberação automática no Finanças Fernandes (produtos com URL de acesso)
  // O segredo fica só na variável de ambiente FINANCAS_LOJA_SECRET.
  const lojaSecret = process.env.FINANCAS_LOJA_SECRET;
  if (lojaSecret && pedido.produto?.arquivo_path?.startsWith("http")) {
    try {
      const resp = await fetch("https://financas.photostillo.com.br/api/loja/liberar", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Loja-Secret": lojaSecret,
        },
        body: JSON.stringify({
          email: pedido.cliente_email,
          nome: pedido.cliente_nome,
          plano: pedido.produto.slug,
        }),
      });
      if (!resp.ok) {
        console.error(
          `Finanças: liberação recusada (${resp.status}) para o pedido ${pedido.id}`
        );
      }
    } catch (err) {
      // Não derruba o webhook: o acesso da loja já foi liberado acima
      console.error(`Finanças: falha ao liberar o pedido ${pedido.id}`, err);
    }
  }

  // Resolve o link de acesso: URL direta (apps) ou URL assinada (arquivos no Storage)
  let acessoUrl: string | null = null;
  let isUrlDireta = false;

  if (pedido.produto?.arquivo_path) {
    if (pedido.produto.arquivo_path.startsWith("http")) {
      // App ou curso — link direto cadastrado no admin
      acessoUrl = pedido.produto.arquivo_path;
      isUrlDireta = true;
    } else {
      // Arquivo no Supabase Storage — gera URL assinada de 24h
      const { data: signed } = await supabase.storage
        .from("produtos")
        .createSignedUrl(pedido.produto.arquivo_path, 86400);
      acessoUrl = signed?.signedUrl ?? null;
    }
  }

  // Envia e-mail com o link
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "https://loja.photostillo.com.br";
  const botaoLabel = isUrlDireta ? "Acessar agora" : "Baixar agora";
  const rodapeLink = isUrlDireta
    ? ""
    : `<p style="color: #666; font-size: 13px; margin-top: 12px;">Link válido por 24 horas. Acesse sua conta para baixar novamente.</p>`;

  await getResend().emails.send({
    from: process.env.EMAIL_FROM!,
    to: pedido.cliente_email,
    subject: `Seu produto está pronto — ${pedido.produto?.nome}`,
    html: `
      <div style="font-family: 'DM Sans', Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #F2EDE8; padding: 40px 24px;">
        <h1 style="font-family: Georgia, serif; color: #1A1A18; font-size: 28px; margin-bottom: 8px;">
          Obrigado pela compra, ${pedido.cliente_nome.split(" ")[0]}!
        </h1>
        <p style="color: #1A1A18; font-size: 16px; line-height: 1.6;">
          Seu pedido de <strong>${pedido.produto?.nome}</strong> foi aprovado.
        </p>
        ${acessoUrl ? `
        <div style="margin: 32px 0;">
          <a href="${acessoUrl}" style="display: inline-block; background: #B85C38; color: #F2EDE8; text-decoration: none; padding: 14px 32px; border-radius: 4px; font-size: 16px; font-weight: 600;">
            ${botaoLabel}
          </a>
          ${rodapeLink}
        </div>
        ` : ""}
        <p style="color: #1A1A18; font-size: 16px; line-height: 1.6;">
          Acesse <a href="${baseUrl}/minha-conta" style="color: #B85C38;">${baseUrl}/minha-conta</a>
          com o e-mail <strong>${pedido.cliente_email}</strong> para ver seus produtos a qualquer momento.
        </p>
        <hr style="border: none; border-top: 1px solid #ddd; margin: 32px 0;" />
        <p style="color: #999; font-size: 13px;">
          Photo Stillo — Rio de Janeiro<br/>
          contato@photostillo.com.br
        </p>
      </div>
    `,
  });

  return NextResponse.json({ ok: true });
}
