import { NextRequest, NextResponse } from "next/server";
import { connection } from "next/server";
import { createServiceClient } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  await connection();
  const { searchParams } = new URL(request.url);
  const email = searchParams.get("email");
  const pedido_id = searchParams.get("pedido_id");

  if (!email || !pedido_id) {
    return NextResponse.json({ erro: "Parâmetros inválidos" }, { status: 400 });
  }

  const supabase = createServiceClient();

  // Verifica se o e-mail tem acesso a esse pedido
  const { data: acesso, error } = await supabase
    .from("acessos")
    .select(`*, pedido:pedidos(produto_id, status), produto:produtos(arquivo_path, nome)`)
    .eq("pedido_id", pedido_id)
    .eq("cliente_email", email)
    .single();

  if (error || !acesso || acesso.pedido?.status !== "aprovado") {
    return NextResponse.json({ erro: "Acesso negado" }, { status: 403 });
  }

  if (!acesso.produto?.arquivo_path) {
    return NextResponse.json({ erro: "Arquivo não disponível" }, { status: 404 });
  }

  // Gera URL assinada de 24h
  const { data: signed, error: signError } = await supabase.storage
    .from("produtos")
    .createSignedUrl(acesso.produto.arquivo_path, 86400);

  if (signError || !signed) {
    return NextResponse.json({ erro: "Erro ao gerar link" }, { status: 500 });
  }

  // Atualiza contador de downloads
  await supabase
    .from("acessos")
    .update({
      download_count: (acesso.download_count ?? 0) + 1,
      last_download: new Date().toISOString(),
    })
    .eq("id", acesso.id);

  return NextResponse.json({ url: signed.signedUrl });
}
