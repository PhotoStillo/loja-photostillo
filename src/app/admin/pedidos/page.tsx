import { Suspense } from "react";
import { connection } from "next/server";
import { createServiceClient } from "@/lib/supabase/server";
import { formatarPreco, formatarData } from "@/lib/utils";

async function PedidosContent() {
  await connection();
  const supabase = createServiceClient();
  const { data: pedidos } = await supabase
    .from("pedidos")
    .select(`*, produto:produtos(nome, slug)`)
    .order("created_at", { ascending: false });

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

  const totalReceita = pedidos
    ?.filter((p: { status: string }) => p.status === "aprovado")
    .reduce((s: number, p: { valor: number }) => s + p.valor, 0) ?? 0;

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-display text-3xl text-[#1A1A18]">Pedidos</h1>
          <p className="text-[#1A1A18]/50 text-sm mt-1">
            {pedidos?.filter((p: { status: string }) => p.status === "aprovado").length ?? 0} aprovados ·{" "}
            {formatarPreco(totalReceita)} no total
          </p>
        </div>
        <a
          href="/api/admin/pedidos?format=csv"
          className="border border-[#1A1A18]/20 text-[#1A1A18] px-5 py-2 rounded text-sm hover:bg-[#1A1A18]/5 transition-colors"
        >
          Exportar CSV
        </a>
      </div>

      <div className="bg-white rounded-lg border border-[#1A1A18]/10 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[#1A1A18]/10">
                <th className="text-left px-5 py-3 text-[#1A1A18]/50 font-medium">Cliente</th>
                <th className="text-left px-5 py-3 text-[#1A1A18]/50 font-medium">Produto</th>
                <th className="text-right px-5 py-3 text-[#1A1A18]/50 font-medium">Valor</th>
                <th className="text-left px-5 py-3 text-[#1A1A18]/50 font-medium">Método</th>
                <th className="text-left px-5 py-3 text-[#1A1A18]/50 font-medium">Status</th>
                <th className="text-left px-5 py-3 text-[#1A1A18]/50 font-medium">Data</th>
              </tr>
            </thead>
            <tbody>
              {(pedidos as Array<{id:string;cliente_nome:string;cliente_email:string;valor:number;status:string;mp_payment_type:string|null;created_at:string;produto:unknown}>)?.map((p) => (
                <tr key={p.id} className="border-b border-[#1A1A18]/5 last:border-0 hover:bg-[#F2EDE8]/30">
                  <td className="px-5 py-3">
                    <div className="font-medium text-[#1A1A18]">{p.cliente_nome}</div>
                    <div className="text-[#1A1A18]/40 text-xs">{p.cliente_email}</div>
                  </td>
                  <td className="px-5 py-3 text-[#1A1A18]">
                    {(p.produto as { nome: string } | null)?.nome}
                  </td>
                  <td className="px-5 py-3 text-right text-[#1A1A18] font-medium">
                    {formatarPreco(p.valor)}
                  </td>
                  <td className="px-5 py-3 text-[#1A1A18]/60 capitalize">
                    {p.mp_payment_type ?? "—"}
                  </td>
                  <td className="px-5 py-3">
                    <span className={`px-2 py-0.5 rounded text-xs font-medium ${statusColor[p.status] ?? ""}`}>
                      {statusLabel[p.status] ?? p.status}
                    </span>
                  </td>
                  <td className="px-5 py-3 text-[#1A1A18]/50">{formatarData(p.created_at)}</td>
                </tr>
              ))}
              {!pedidos?.length && (
                <tr>
                  <td colSpan={6} className="px-5 py-12 text-center text-[#1A1A18]/40">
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

function PedidosSkeleton() {
  return (
    <div className="animate-pulse">
      <div className="flex items-center justify-between mb-8">
        <div>
          <div className="h-9 w-32 bg-[#1A1A18]/10 rounded mb-2" />
          <div className="h-4 w-48 bg-[#1A1A18]/10 rounded" />
        </div>
        <div className="h-9 w-32 bg-[#1A1A18]/10 rounded" />
      </div>
      <div className="bg-white rounded-lg border border-[#1A1A18]/10 h-96" />
    </div>
  );
}

export default function PedidosPage() {
  return (
    <Suspense fallback={<PedidosSkeleton />}>
      <PedidosContent />
    </Suspense>
  );
}
