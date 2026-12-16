import { Suspense } from "react";
import { connection } from "next/server";
import { createServiceClient } from "@/lib/supabase/server";
import { formatarPreco } from "@/lib/utils";
import { CATEGORIAS } from "@/types";
import type { Produto, Categoria } from "@/types";
import Link from "next/link";
import ProdutoAcoes from "./ProdutoAcoes";

const BADGE: Record<Categoria, string> = {
  "photo-stillo": "bg-amber-50 text-amber-800",
  "stillo-digital": "bg-blue-50 text-blue-800",
  "recreio-business": "bg-green-50 text-green-700",
};

async function ProdutosContent() {
  await connection();
  const supabase = createServiceClient();
  const { data: produtos } = await supabase
    .from("produtos")
    .select("*")
    .order("categoria", { ascending: true })
    .order("nome", { ascending: true });

  const grupos = CATEGORIAS.map((cat) => ({
    ...cat,
    produtos: (produtos as Produto[] | null)?.filter((p) => p.categoria === cat.value) ?? [],
  })).filter((g) => g.produtos.length > 0);

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <h1 className="font-display text-3xl text-[#1A1A18]">Produtos</h1>
        <Link
          href="/admin/produtos/novo"
          className="bg-[#B85C38] text-[#F2EDE8] px-5 py-2 rounded text-sm font-medium hover:bg-[#9A4A2A] transition-colors"
        >
          + Novo produto
        </Link>
      </div>

      {grupos.length === 0 && (
        <div className="bg-white rounded-lg border border-[#1A1A18]/10 px-5 py-12 text-center text-[#1A1A18]/40">
          Nenhum produto cadastrado.{" "}
          <Link href="/admin/produtos/novo" className="text-[#B85C38] hover:underline">
            Criar o primeiro
          </Link>
        </div>
      )}

      {grupos.map((grupo) => (
        <div key={grupo.value} className="mb-8">
          <h2 className="text-xs font-semibold uppercase tracking-widest text-[#1A1A18]/40 mb-3">
            {grupo.label} · {grupo.produtos.length} produto{grupo.produtos.length !== 1 ? "s" : ""}
          </h2>
          <div className="bg-white rounded-lg border border-[#1A1A18]/10 overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[#1A1A18]/10">
                  <th className="text-left px-5 py-3 text-[#1A1A18]/50 font-medium">Nome</th>
                  <th className="text-left px-5 py-3 text-[#1A1A18]/50 font-medium hidden md:table-cell">Slug</th>
                  <th className="text-right px-5 py-3 text-[#1A1A18]/50 font-medium">Preço</th>
                  <th className="text-left px-5 py-3 text-[#1A1A18]/50 font-medium">Status</th>
                  <th className="text-left px-5 py-3 text-[#1A1A18]/50 font-medium">Ações</th>
                </tr>
              </thead>
              <tbody>
                {grupo.produtos.map((p) => (
                  <tr key={p.id} className="border-b border-[#1A1A18]/5 last:border-0">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        {p.capa_url && (
                          <img
                            src={p.capa_url}
                            alt={p.nome}
                            className="w-10 h-10 object-cover rounded flex-shrink-0"
                          />
                        )}
                        <span className="font-medium text-[#1A1A18] leading-tight">{p.nome}</span>
                      </div>
                    </td>
                    <td className="px-5 py-4 text-[#1A1A18]/50 font-mono text-xs hidden md:table-cell">{p.slug}</td>
                    <td className="px-5 py-4 text-right text-[#1A1A18] font-medium whitespace-nowrap">
                      {formatarPreco(p.preco)}
                    </td>
                    <td className="px-5 py-4">
                      <span
                        className={`px-2 py-0.5 rounded text-xs font-medium ${
                          p.ativo
                            ? "text-green-700 bg-green-50"
                            : "text-gray-500 bg-gray-100"
                        }`}
                      >
                        {p.ativo ? "Ativo" : "Inativo"}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <ProdutoAcoes produto={p} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ))}
    </div>
  );
}

function ProdutosSkeleton() {
  return (
    <div className="animate-pulse">
      <div className="flex items-center justify-between mb-8">
        <div className="h-9 w-32 bg-[#1A1A18]/10 rounded" />
        <div className="h-9 w-36 bg-[#1A1A18]/10 rounded" />
      </div>
      <div className="bg-white rounded-lg border border-[#1A1A18]/10 h-64 mb-8" />
      <div className="bg-white rounded-lg border border-[#1A1A18]/10 h-48" />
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
