import { NextRequest, NextResponse } from "next/server";
import { connection } from "next/server";
import { createServiceClient } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  await connection();
  const { searchParams } = new URL(request.url);
  const pedido_id = searchParams.get("pedido_id");

  if (!pedido_id) {
    return NextResponse.json({ erro: "pedido_id obrigatório" }, { status: 400 });
  }

  const supabase = createServiceClient();
  const { data, error } = await supabase
    .from("pedidos")
    .select("id, status, mp_payment_id")
    .eq("id", pedido_id)
    .single();

  if (error) return NextResponse.json({ erro: "Pedido não encontrado" }, { status: 404 });

  return NextResponse.json({ status: data.status });
}
