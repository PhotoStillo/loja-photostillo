import { Suspense } from "react";
import { connection } from "next/server";
import { createServiceClient } from "@/lib/supabase/server";
import { formatarPreco, formatarData } from "@/lib/utils";
import { resumoGeralVendas } from "@/lib/vendas";
import Link from "next/link";

async function DashboardContent() {
  await connection();
  const supabase = createServiceClient();

  const hoje = new Date();
  const inicioDia = new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate()).toISOString();
  const inicioMes = new Date(hoje.getFullYear(), hoje.getMonth(), 1).toISOString();

  const [
    vendas,
    { data: pedidosHoje },
    { data: pedidosMes },
    { data: ultimosPedidos },
    { count: totalProdutos },
  ] = await Promise.all([
    resumoGeralVendas(),
    supabase.from("pedidos").select("valor").eq("status", "aprovado").gte("paid_at", inicioDia),
    supabase.from("pedidos").select("valor").eq("status", "aprovado").gte("paid_at", inicioMes),
    supabase.from("pedidos").select(`
      id, cliente_nome, cliente_email, valor, status, created_at,
      produto:produtos(nome)
    `).order("created_at", { ascending: false }).limit(5),
    supabase.from("produtos").select("*", { count: "exact", head: true }).eq("ativo", true),
  ]);

  const receitaHoje = pedidosHoje?.reduce((s: number, p: { valor: number }) => s + p.valor, 0) ?? 0;
  const receitaMes = pedidosMes?.reduce((s: number, p: { valor: number }) => s + p.valor, 0) ?? 0;

  const statusLabel: Record<string, string> = {
    pendente: "Pendente",
    aprovado: "Aprovado",
    cancelado: "Cancelado",
    reembolsado: "Reembolsado",
  };

  const statusColor: Record<string, string> = {
    pendente: "text-yellow-300 bg-yellow-900/30",
    aprovado: "text-green-300 bg-green-900/30",
    cancelado: "text-red-300 bg-red-900/30",
    reembolsado: "text-[#A79E8E] bg-white/5",
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <h1 className="font-display text-3xl text-[#F5F1E8]">Dashboard</h1>
        <Link
          href="/admin/produtos/novo"
          className="bg-[#C9922E] text-[#171310] px-5 py-2 rounded text-sm font-semibold hover:bg-[#F2CE84] transition-colors"
        >
          + Novo produto
        </Link>
      </div>

      {/* Faixa de vendas — sempre no topo */}
      <div className="rounded-xl bg-gradient-to-r from-[#C9922E] to-[#F2CE84] text-[#171310] px-6 py-5 mb-8">
        <p className="text-xs font-semibold uppercase tracking-widest mb-3">Vendas (pedidos aprovados)</p>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div>
            <p className="text-xs uppercase tracking-wider opacity-70">Total de vendas</p>
            <p className="font-display text-3xl font-bold">{vendas.quantidade}</p>
          </div>
          <div>
            <p className="text-xs uppercase tracking-wider opacity-70">Bruto</p>
            <p className="font-display text-3xl font-bold">{formatarPreco(vendas.bruto)}</p>
          </div>
          <div>
            <p className="text-xs uppercase tracking-wider opacity-70">Taxa Mercado Pago</p>
            <p className="font-display text-3xl font-bold">− {formatarPreco(vendas.taxa)}</p>
          </div>
          <div>
            <p className="text-xs uppercase tracking-wider opacity-70">Líquido</p>
            <p className="font-display text-3xl font-bold">{formatarPreco(vendas.liquido)}</p>
          </div>
        </div>
        <Link href="/admin/vendas" className="inline-block mt-3 text-sm font-medium underline underline-offset-2 hover:opacity-80">
          Ver vendas por produto →
        </Link>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-8">
        {[
          { label: "Produtos ativos", valor: totalProdutos ?? 0, formato: "numero" },
          { label: "Receita hoje", valor: receitaHoje, formato: "moeda" },
          { label: "Receita no mês", valor: receitaMes, formato: "moeda" },
        ].map((m: { label: string; valor: number; formato: string }) => (
          <div key={m.label} className="bg-[#1D1B18] rounded-lg p-5 border border-white/10">
            <p className="text-[#A79E8E] text-xs uppercase tracking-wider mb-1">{m.label}</p>
            <p className="font-display text-2xl text-[#F5F1E8]">
              {m.formato === "moeda" ? formatarPreco(m.valor as number) : m.valor}
            </p>
          </div>
        ))}
      </div>

      <div className="bg-[#1D1B18] rounded-lg border border-white/10">
        <div className="flex items-center justify-between p-5 border-b border-white/10">
          <h2 className="font-display text-xl text-[#F5F1E8]">Últimos pedidos</h2>
          <Link href="/admin/pedidos" className="text-[#F2CE84] text-sm hover:underline">
            Ver todos
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-white/10">
                <th className="text-left px-5 py-3 text-[#A79E8E] font-medium">Cliente</th>
                <th className="text-left px-5 py-3 text-[#A79E8E] font-medium">Produto</th>
                <th className="text-right px-5 py-3 text-[#A79E8E] font-medium">Valor</th>
                <th className="text-left px-5 py-3 text-[#A79E8E] font-medium">Status</th>
                <th className="text-left px-5 py-3 text-[#A79E8E] font-medium">Data</th>
              </tr>
            </thead>
            <tbody>
              {(ultimosPedidos as Array<{id:string;cliente_nome:string;cliente_email:string;valor:number;status:string;created_at:string;produto:unknown}>)?.map((p) => (
                <tr key={p.id} className="border-b border-white/5 last:border-0">
                  <td className="px-5 py-3">
                    <div className="font-medium text-[#F5F1E8]">{p.cliente_nome}</div>
                    <div className="text-[#A79E8E] text-xs">{p.cliente_email}</div>
                  </td>
                  <td className="px-5 py-3 text-[#F5F1E8]">
                    {(p.produto as { nome: string } | null)?.nome}
                  </td>
                  <td className="px-5 py-3 text-right text-[#F5F1E8] font-medium">
                    {formatarPreco(p.valor)}
                  </td>
                  <td className="px-5 py-3">
                    <span className={`px-2 py-0.5 rounded text-xs font-medium ${statusColor[p.status] ?? ""}`}>
                      {statusLabel[p.status] ?? p.status}
                    </span>
                  </td>
                  <td className="px-5 py-3 text-[#A79E8E]">{formatarData(p.created_at)}</td>
                </tr>
              ))}
              {!ultimosPedidos?.length && (
                <tr>
                  <td colSpan={5} className="px-5 py-8 text-center text-[#A79E8E]">
                    Nenhum pedido ainda.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function DashboardSkeleton() {
  return (
    <div className="animate-pulse">
      <div className="flex items-center justify-between mb-8">
        <div className="h-9 w-40 bg-white/10 rounded" />
        <div className="h-9 w-36 bg-white/10 rounded" />
      </div>
      <div className="rounded-xl bg-[#C9922E]/30 h-32 mb-8" />
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-8">
        {[1,2,3].map(i => (
          <div key={i} className="bg-[#1D1B18] rounded-lg p-5 border border-white/10">
            <div className="h-3 w-24 bg-white/10 rounded mb-2" />
            <div className="h-8 w-20 bg-white/10 rounded" />
          </div>
        ))}
      </div>
      <div className="bg-[#1D1B18] rounded-lg border border-white/10 h-64" />
    </div>
  );
}

export default function AdminDashboard() {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <DashboardContent />
    </Suspense>
  );
}
