import { NextRequest, NextResponse } from "next/server";
import { connection } from "next/server";
import { createServiceClient } from "@/lib/supabase/server";
import { slugify } from "@/lib/utils";

export async function GET() {
  await connection();
  const supabase = createServiceClient();
  const { data, error } = await supabase
    .from("produtos")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) return NextResponse.json({ erro: error.message }, { status: 500 });
  return NextResponse.json(data);
}

export async function POST(request: NextRequest) {
  await connection();
  const supabase = createServiceClient();
  const body = await request.json();

  const slug = body.slug || slugify(body.nome);

  const { data, error } = await supabase
    .from("produtos")
    .insert({
      slug,
      nome: body.nome,
      descricao: body.descricao || null,
      preco: parseFloat(body.preco),
      preco_promocional:
        body.preco_promocional === null || body.preco_promocional === undefined || body.preco_promocional === ""
          ? null
          : parseFloat(body.preco_promocional),
      estoque:
        body.estoque === null || body.estoque === undefined || body.estoque === ""
          ? null
          : parseInt(body.estoque, 10),
      arquivo_path: body.arquivo_path || null,
      capa_url: body.capa_url || null,
      ativo: body.ativo ?? true,
      categoria: body.categoria || "stillo-digital",
    })
    .select()
    .single();

  if (error) return NextResponse.json({ erro: error.message }, { status: 500 });
  return NextResponse.json(data, { status: 201 });
}
