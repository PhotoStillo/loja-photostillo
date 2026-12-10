import { Suspense } from "react";
import { connection } from "next/server";
import { createServiceClient } from "@/lib/supabase/server";
import { formatarPreco } from "@/lib/utils";
import Link from "next/link";
import ProdutoAcoes from "./ProdutoAcoes";

async function ProdutosContent() {
  await connection();
  const supabase = createServiceClient();
  const { data: produtos } = await supabase
    .from("produtos")
    .select("*")
    .order("created_at", { ascending: false });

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

      <div className="bg-white rounded-lg border border-[#1A1A18]/10 overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-[#1A1A18]/10">
              <th className="text-left px-5 py-3 text-[#1A1A18]/50 font-medium">Nome</th>
              <th className="text-left px-5 py-3 text-[#1A1A18]/50 font-medium">Slug</th>
              <th className="text-right px-5 py-3 text-[#1A1A18]/50 font-medium">Preço</th>
              <th className="text-left px-5 py-3 text-[#1A1A18]/50 font-medium">Status</th>
              <th className="text-left px-5 py-3 text-[#1A1A18]/50 font-medium">Ações</th>
            </tr>
          </thead>
          <tbody>
            {(produtos as Array<{id:string;nome:string;slug:string;preco:number;capa_url:string|null;ativo:boolean;descricao:string|null;arquivo_path:string|null;created_at:string}>)?.map((p) => (
              <tr key={p.id} className="border-b border-[#1A1A18]/5 last:border-0">
                <td className="px-5 py-4">
                  <div className="flex items-center gap-3">
                    {p.capa_url && (
                      <img
                        src={p.capa_url}
                        alt={p.nome}
                        className="w-10 h-10 object-cover rounded"
                      />
                    )}
                    <span className="font-medium text-[#1A1A18]">{p.nome}</span>
                  </div>
                </td>
                <td className="px-5 py-4 text-[#1A1A18]/50 font-mono text-xs">{p.slug}</td>
                <td className="px-5 py-4 text-right text-[#1A1A18] font-medium">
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
            {!produtos?.length && (
              <tr>
                <td colSpan={5} className="px-5 py-12 text-center text-[#1A1A18]/40">
                  Nenhum produto cadastrado.{" "}
                  <Link href="/admin/produtos/novo" className="text-[#B85C38] hover:underline">
                    Criar o primeiro
                  </Link>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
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
      <div className="bg-white rounded-lg border border-[#1A1A18]/10 h-64" />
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
