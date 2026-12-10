import { NextRequest, NextResponse } from "next/server";
import { connection } from "next/server";
import { MercadoPagoConfig, Payment } from "mercadopago";
import { createServiceClient } from "@/lib/supabase/server";

function getMp() {
  return new MercadoPagoConfig({ accessToken: process.env.MP_ACCESS_TOKEN! });
}

export async function POST(request: NextRequest) {
  await connection();
  const { nome, email, cpf, produto_id, metodo } = await request.json();

  if (!nome || !email || !cpf || !produto_id || !metodo) {
    return NextResponse.json({ erro: "Dados incompletos" }, { status: 400 });
  }

  const supabase = createServiceClient();

  // Busca o produto
  const { data: produto, error: produtoErro } = await supabase
    .from("produtos")
    .select("id, nome, preco")
    .eq("id", produto_id)
    .eq("ativo", true)
    .single();

  if (produtoErro || !produto) {
    return NextResponse.json({ erro: "Produto não encontrado" }, { status: 404 });
  }

  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000";
  const cpfLimpo = cpf.replace(/\D/g, "");

  const paymentApi = new Payment(getMp());

  if (metodo === "pix") {
    const payment = await paymentApi.create({
      body: {
        transaction_amount: produto.preco,
        description: `${produto.nome} — Photo Stillo`,
        payment_method_id: "pix",
        payer: {
          email,
          first_name: nome.split(" ")[0],
          last_name: nome.split(" ").slice(1).join(" ") || ".",
          identification: { type: "CPF", number: cpfLimpo },
        },
        notification_url: `${baseUrl}/api/webhook/mercadopago`,
      },
    });

    // Salva pedido no banco
    const { data: pedido, error: pedidoErro } = await supabase
      .from("pedidos")
      .insert({
        produto_id,
        cliente_nome: nome,
        cliente_email: email,
        cliente_cpf: cpfLimpo,
        valor: produto.preco,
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

  return NextResponse.json({ erro: "Método não suportado" }, { status: 400 });
}
