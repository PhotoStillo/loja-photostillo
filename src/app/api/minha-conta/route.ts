import { NextRequest, NextResponse } from "next/server";
import { connection } from "next/server";
import { createServiceClient } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  await connection();
  const { searchParams } = new URL(request.url);
  const email = searchParams.get("email");

  if (!email) {
    return NextResponse.json({ erro: "E-mail obrigatório" }, { status: 400 });
  }

  const supabase = createServiceClient();

  const { data, error } = await supabase
    .from("pedidos")
    .select(`
      id,
      status,
      valor,
      paid_at,
      created_at,
      produto:produtos(id, nome, slug, capa_url)
    `)
    .eq("cliente_email", email)
    .eq("status", "aprovado")
    .order("paid_at", { ascending: false });

  if (error) return NextResponse.json({ erro: error.message }, { status: 500 });
  return NextResponse.json(data ?? []);
}
