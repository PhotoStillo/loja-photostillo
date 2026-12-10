import { Suspense } from "react";
import { connection } from "next/server";
import { createServiceClient } from "@/lib/supabase/server";
import { formatarPreco, formatarData } from "@/lib/utils";
import Link from "next/link";

async function DashboardContent() {
  await connection();
  const supabase = createServiceClient();

  const hoje = new Date();
  const inicioDia = new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate()).toISOString();
  const inicioMes = new Date(hoje.getFullYear(), hoje.getMonth(), 1).toISOString();

  const [
    { count: totalPedidos },
    { data: pedidosHoje },
    { data: pedidosMes },
    { data: ultimosPedidos },
    { count: totalProdutos },
  ] = await Promise.all([
    supabase.from("pedidos").select("*", { count: "exact", head: true }).eq("status", "aprovado"),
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
    pendente: "text-yellow-700 bg-yellow-50",
    aprovado: "text-green-700 bg-green-50",
    cancelado: "text-red-700 bg-red-50",
    reembolsado: "text-gray-700 bg-gray-50",
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <h1 className="font-display text-3xl text-[#1A1A18]">Dashboard</h1>
        <Link
          href="/admin/produtos/novo"
          className="bg-[#B85C38] text-[#F2EDE8] px-5 py-2 rounded text-sm font-medium hover:bg-[#9A4A2A] transition-colors"
        >
          + Novo produto
        </Link>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {[
          { label: "Produtos ativos", valor: totalProdutos ?? 0, formato: "numero" },
          { label: "Total de vendas", valor: totalPedidos ?? 0, formato: "numero" },
          { label: "Receita hoje", valor: receitaHoje, formato: "moeda" },
          { label: "Receita no mês", valor: receitaMes, formato: "moeda" },
        ].map((m: { label: string; valor: number; formato: string }) => (
          <div key={m.label} className="bg-white rounded-lg p-5 border border-[#1A1A18]/10">
            <p className="text-[#1A1A18]/50 text-xs uppercase tracking-wider mb-1">{m.label}</p>
            <p className="font-display text-2xl text-[#1A1A18]">
              {m.formato === "moeda" ? formatarPreco(m.valor as number) : m.valor}
            </p>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-lg border border-[#1A1A18]/10">
        <div className="flex items-center justify-between p-5 border-b border-[#1A1A18]/10">
          <h2 className="font-display text-xl text-[#1A1A18]">Últimos pedidos</h2>
          <Link href="/admin/pedidos" className="text-[#B85C38] text-sm hover:underline">
            Ver todos
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[#1A1A18]/10">
                <th className="text-left px-5 py-3 text-[#1A1A18]/50 font-medium">Cliente</th>
                <th className="text-left px-5 py-3 text-[#1A1A18]/50 font-medium">Produto</th>
                <th className="text-right px-5 py-3 text-[#1A1A18]/50 font-medium">Valor</th>
                <th className="text-left px-5 py-3 text-[#1A1A18]/50 font-medium">Status</th>
                <th className="text-left px-5 py-3 text-[#1A1A18]/50 font-medium">Data</th>
              </tr>
            </thead>
            <tbody>
              {(ultimosPedidos as Array<{id:string;cliente_nome:string;cliente_email:string;valor:number;status:string;created_at:string;produto:unknown}>)?.map((p) => (
                <tr key={p.id} className="border-b border-[#1A1A18]/5 last:border-0">
                  <td className="px-5 py-3">
                    <div className="font-medium text-[#1A1A18]">{p.cliente_nome}</div>
                    <div className="text-[#1A1A18]/50 text-xs">{p.cliente_email}</div>
                  </td>
                  <td className="px-5 py-3 text-[#1A1A18]">
                    {(p.produto as { nome: string } | null)?.nome}
                  </td>
                  <td className="px-5 py-3 text-right text-[#1A1A18] font-medium">
                    {formatarPreco(p.valor)}
                  </td>
                  <td className="px-5 py-3">
                    <span className={`px-2 py-0.5 rounded text-xs font-medium ${statusColor[p.status] ?? ""}`}>
                      {statusLabel[p.status] ?? p.status}
                    </span>
                  </td>
                  <td className="px-5 py-3 text-[#1A1A18]/50">{formatarData(p.created_at)}</td>
                </tr>
              ))}
              {!ultimosPedidos?.length && (
                <tr>
                  <td colSpan={5} className="px-5 py-8 text-center text-[#1A1A18]/40">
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
        <div className="h-9 w-40 bg-[#1A1A18]/10 rounded" />
        <div className="h-9 w-36 bg-[#1A1A18]/10 rounded" />
      </div>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {[1,2,3,4].map(i => (
          <div key={i} className="bg-white rounded-lg p-5 border border-[#1A1A18]/10">
            <div className="h-3 w-24 bg-[#1A1A18]/10 rounded mb-2" />
            <div className="h-8 w-20 bg-[#1A1A18]/10 rounded" />
          </div>
        ))}
      </div>
      <div className="bg-white rounded-lg border border-[#1A1A18]/10 h-64" />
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
