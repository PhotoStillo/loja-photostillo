import { Suspense } from "react";
import { connection } from "next/server";
import { createServiceClient } from "@/lib/supabase/server";
import type { Produto } from "@/types";
import { vendasPorProduto } from "@/lib/vendas";
import Link from "next/link";
import ProdutosLista, { type VendaProduto } from "./ProdutosLista";

async function ProdutosContent() {
  await connection();
  const supabase = createServiceClient();

  const [{ data: produtos }, porProduto] = await Promise.all([
    supabase
      .from("produtos")
      .select("*")
      .order("categoria", { ascending: true })
      .order("nome", { ascending: true }),
    vendasPorProduto(),
  ]);

  const vendas: Record<string, VendaProduto> = {};
  for (const v of porProduto) {
    if (v.quantidade > 0) {
      vendas[v.produto_id] = {
        quantidade: v.quantidade,
        bruto: v.bruto,
        taxa: v.taxa,
        liquido: v.liquido,
      };
    }
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <h1 className="font-display text-3xl text-[#F5F1E8]">Produtos</h1>
        <Link
          href="/admin/produtos/novo"
          className="bg-[#C9922E] text-[#171310] px-5 py-2 rounded text-sm font-semibold hover:bg-[#F2CE84] transition-colors"
        >
          + Novo produto
        </Link>
      </div>

      <ProdutosLista produtos={(produtos as Produto[] | null) ?? []} vendas={vendas} />
    </div>
  );
}

function ProdutosSkeleton() {
  return (
    <div className="animate-pulse">
      <div className="flex items-center justify-between mb-8">
        <div className="h-9 w-32 bg-white/10 rounded" />
        <div className="h-9 w-36 bg-white/10 rounded" />
      </div>
      <div className="bg-[#1D1B18] rounded-lg border border-white/10 h-64 mb-8" />
      <div className="bg-[#1D1B18] rounded-lg border border-white/10 h-48" />
    </div>
  );
}

export default function ProdutosPage() {
  return (
    <Suspense fallback={<ProdutosSkeleton />}>
      <ProdutosContent />
    </Suspense>
  );
}
