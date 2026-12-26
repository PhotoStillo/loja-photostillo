import { NextRequest, NextResponse } from "next/server";
import { connection } from "next/server";
import { createServiceClient } from "@/lib/supabase/server";

type Params = { params: Promise<{ id: string }> };

export async function GET(_req: NextRequest, { params }: Params) {
  await connection();
  const { id } = await params;
  const supabase = createServiceClient();
  const { data, error } = await supabase
    .from("produtos")
    .select("*")
    .eq("id", id)
    .single();

  if (error) return NextResponse.json({ erro: error.message }, { status: 404 });
  return NextResponse.json(data);
}

const CAMPOS_EDITAVEIS = [
  "nome",
  "slug",
  "descricao",
  "preco",
  "preco_promocional",
  "estoque",
  "arquivo_path",
  "capa_url",
  "ativo",
  "categoria",
] as const;

export async function PATCH(request: NextRequest, { params }: Params) {
  await connection();
  const { id } = await params;
  const supabase = createServiceClient();
  const body = await request.json();

  // Só campos conhecidos entram no update; números chegam como string do form
  const update: Record<string, unknown> = {};
  for (const campo of CAMPOS_EDITAVEIS) {
    if (!(campo in body)) continue;
    const valor = body[campo];
    if (campo === "preco") update.preco = parseFloat(valor);
    else if (campo === "preco_promocional")
      update.preco_promocional = valor === null || valor === "" ? null : parseFloat(valor);
    else if (campo === "estoque")
      update.estoque = valor === null || valor === "" ? null : parseInt(valor, 10);
    else update[campo] = valor;
  }

  const { data, error } = await supabase
    .from("produtos")
    .update(update)
    .eq("id", id)
    .select()
    .single();

  if (error) return NextResponse.json({ erro: error.message }, { status: 500 });
  return NextResponse.json(data);
}

export async function DELETE(_req: NextRequest, { params }: Params) {
  await connection();
  const { id } = await params;
  const supabase = createServiceClient();
  const { error } = await supabase.from("produtos").delete().eq("id", id);

  if (error) return NextResponse.json({ erro: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}
