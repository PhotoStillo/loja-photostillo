import { NextRequest, NextResponse } from "next/server";
import { connection } from "next/server";
import { MercadoPagoConfig, Payment } from "mercadopago";
import { createServiceClient } from "@/lib/supabase/server";
import { precoEfetivo } from "@/lib/utils";

function getMp() {
  return new MercadoPagoConfig({ accessToken: process.env.MP_ACCESS_TOKEN! });
}

export async function POST(request: NextRequest) {
  await connection();
  const body = await request.json();
  const { nome, email, cpf, produto_id, metodo } = body;

  if (!nome || !email || !cpf || !produto_id || !metodo) {
    return NextResponse.json({ erro: "Dados incompletos" }, { status: 400 });
  }

  const supabase = createServiceClient();

  const { data: produto, error: produtoErro } = await supabase
    .from("produtos")
    .select("id, nome, preco, preco_promocional, estoque")
    .eq("id", produto_id)
    .eq("ativo", true)
    .single();

  if (produtoErro || !produto) {
    return NextResponse.json({ erro: "Produto não encontrado" }, { status: 404 });
  }

  if (produto.estoque != null && produto.estoque <= 0) {
    return NextResponse.json({ erro: "Produto esgotado" }, { status: 400 });
  }

  // Preço cobrado: promocional quando existir, senão o preço cheio
  const valorFinal = precoEfetivo(produto);

  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000";
  const cpfLimpo = cpf.replace(/\D/g, "");
  const paymentApi = new Payment(getMp());

  const nomeParts = nome.trim().split(" ");
  const firstName = nomeParts[0];
  const lastName = nomeParts.slice(1).join(" ") || ".";

  // ── Pix ────────────────────────────────────────────────────────────────────

  if (metodo === "pix") {
    const payment = await paymentApi.create({
      body: {
        transaction_amount: valorFinal,
        description: `${produto.nome} — Photo Stillo`,
        payment_method_id: "pix",
        payer: {
          email,
          first_name: firstName,
          last_name: lastName,
          identification: { type: "CPF", number: cpfLimpo },
        },
        notification_url: `${baseUrl}/api/webhook/mercadopago`,
      },
    });

    const { data: pedido, error: pedidoErro } = await supabase
      .from("pedidos")
      .insert({
        produto_id,
        cliente_nome: nome,
        cliente_email: email,
        cliente_cpf: cpfLimpo,
        valor: valorFinal,
        status: "pendente",
        mp_payment_id: String(payment.id),
        mp_payment_type: "pix",
        mp_qr_code: payment.point_of_interaction?.transaction_data?.qr_code ?? null,
        mp_qr_code_base64: payment.point_of_interaction?.transaction_data?.qr_code_base64 ?? null,
      })
      .select()
      .single();

    if (pedidoErro) {
      return NextResponse.json({ erro: "Erro ao salvar pedido" }, { status: 500 });
    }

    return NextResponse.json({
      pedido_id: pedido.id,
      mp_payment_id: payment.id,
      qr_code: payment.point_of_interaction?.transaction_data?.qr_code,
      qr_code_base64: payment.point_of_interaction?.transaction_data?.qr_code_base64,
    });
  }

  // ── Cartão de crédito ──────────────────────────────────────────────────────

  if (metodo === "cartao") {
    const { token, payment_method_id, installments, issuer_id } = body;

    if (!token) {
      return NextResponse.json({ erro: "Token do cartão inválido" }, { status: 400 });
    }

    let payment;
    try {
      payment = await paymentApi.create({
        body: {
          transaction_amount: valorFinal,
          token,
          description: `${produto.nome} — Photo Stillo`,
          installments: Number(installments) || 1,
          payment_method_id,
          issuer_id: issuer_id ? Number(issuer_id) : undefined,
          payer: {
            email,
            first_name: firstName,
            last_name: lastName,
            identification: { type: "CPF", number: cpfLimpo },
          },
          notification_url: `${baseUrl}/api/webhook/mercadopago`,
        },
      });
    } catch (err: any) {
      return NextResponse.json(
        { erro: err?.message ?? "Erro ao processar o cartão" },
        { status: 500 }
      );
    }

    const statusFinal =
      payment.status === "approved" ? "aprovado" : "pendente";

    await supabase.from("pedidos").insert({
      produto_id,
      cliente_nome: nome,
      cliente_email: email,
      cliente_cpf: cpfLimpo,
      valor: valorFinal,
      status: statusFinal,
      mp_payment_id: String(payment.id),
      mp_payment_type: "credit_card",
      paid_at: statusFinal === "aprovado" ? new Date().toISOString() : null,
      mp_taxa:
        statusFinal === "aprovado"
          ? payment.fee_details?.reduce((s, f) => s + (Number(f.amount) || 0), 0) ?? null
          : null,
      mp_liquido:
        statusFinal === "aprovado" && payment.transaction_details?.net_received_amount != null
          ? Number(payment.transaction_details.net_received_amount)
          : null,
    });

    // Baixa de estoque quando o cartão aprova na hora
    if (statusFinal === "aprovado" && produto.estoque != null) {
      await supabase
        .from("produtos")
        .update({ estoque: Math.max(0, produto.estoque - 1) })
        .eq("id", produto_id);
    }

    return NextResponse.json({
      status: payment.status,
      status_detail: payment.status_detail,
    });
  }

  // ── Boleto ─────────────────────────────────────────────────────────────────

  if (metodo === "boleto") {
    const { endereco } = body as {
      endereco: {
        cep: string;
        rua: string;
        numero: string;
        bairro: string;
        cidade: string;
        uf: string;
      };
    };

    if (!endereco?.cep || !endereco?.numero) {
      return NextResponse.json(
        { erro: "Endereço incompleto para geração do boleto" },
        { status: 400 }
      );
    }

    let payment;
    try {
      payment = await paymentApi.create({
        body: {
          transaction_amount: valorFinal,
          description: `${produto.nome} — Photo Stillo`,
          payment_method_id: "bolbradesco",
          payer: {
            email,
            first_name: firstName,
            last_name: lastName,
            identification: { type: "CPF", number: cpfLimpo },
            address: {
              zip_code: endereco.cep.replace(/\D/g, ""),
              street_name: endereco.rua,
              street_number: endereco.numero,
              neighborhood: endereco.bairro,
              city: endereco.cidade,
              federal_unit: endereco.uf,
            },
          },
          notification_url: `${baseUrl}/api/webhook/mercadopago`,
        },
      });
    } catch (err: any) {
      return NextResponse.json(
        { erro: err?.message ?? "Erro ao gerar o boleto" },
        { status: 500 }
      );
    }

    const { data: pedido, error: pedidoErro } = await supabase
      .from("pedidos")
      .insert({
        produto_id,
        cliente_nome: nome,
        cliente_email: email,
        cliente_cpf: cpfLimpo,
        valor: valorFinal,
        status: "pendente",
        mp_payment_id: String(payment.id),
        mp_payment_type: "boleto",
      })
      .select()
      .single();

    if (pedidoErro) {
      return NextResponse.json({ erro: "Erro ao salvar pedido" }, { status: 500 });
    }

    return NextResponse.json({
      pedido_id: pedido.id,
      barcode: (payment as any).barcode?.content ?? "",
      pdf_url: payment.transaction_details?.external_resource_url ?? null,
    });
  }

  return NextResponse.json({ erro: "Método não suportado" }, { status: 400 });
}
