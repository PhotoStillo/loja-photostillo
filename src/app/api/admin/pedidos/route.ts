import { NextResponse } from "next/server";
import { connection } from "next/server";
import { createServiceClient } from "@/lib/supabase/server";

export async function GET() {
  await connection();
  const supabase = createServiceClient();
  const { data, error } = await supabase
    .from("pedidos")
    .select(`*, produto:produtos(nome, slug)`)
    .order("created_at", { ascending: false });

  if (error) return NextResponse.json({ erro: error.message }, { status: 500 });
  return NextResponse.json(data);
}
