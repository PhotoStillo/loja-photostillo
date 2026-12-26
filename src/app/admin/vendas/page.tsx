import { Suspense } from "react";
import { connection } from "next/server";
import { formatarPreco } from "@/lib/utils";
import { vendasPorProduto } from "@/lib/vendas";

async function VendasContent() {
  await connection();
  const linhas = await vendasPorProduto();

  const total = linhas.reduce(
    (t, v) => ({
      quantidade: t.quantidade + v.quantidade,
      bruto: t.bruto + v.bruto,
      taxa: t.taxa + v.taxa,
      liquido: t.liquido + v.liquido,
    }),
    { quantidade: 0, bruto: 0, taxa: 0, liquido: 0 }
  );

  return (
    <div>
      <div className="mb-8">
        <h1 className="font-display text-3xl text-[#F5F1E8]">Vendas</h1>
        <p className="text-[#A79E8E] text-sm mt-1">
          Somente pedidos aprovados. Taxa e líquido vêm do Mercado Pago (gravados no pagamento);
          pedidos antigos sem esses dados entram com líquido estimado (bruto − taxa).
        </p>
      </div>

      {/* Faixa de totais */}
      <div className="rounded-xl bg-gradient-to-r from-[#C9922E] to-[#F2CE84] text-[#171310] px-6 py-5 mb-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div>
            <p className="text-xs uppercase tracking-wider opacity-70">Total de vendas</p>
            <p className="font-display text-3xl font-bold">{total.quantidade}</p>
          </div>
          <div>
            <p className="text-xs uppercase tracking-wider opacity-70">Bruto</p>
            <p className="font-display text-3xl font-bold">{formatarPreco(total.bruto)}</p>
          </div>
          <div>
            <p className="text-xs uppercase tracking-wider opacity-70">Taxa Mercado Pago</p>
            <p className="font-display text-3xl font-bold">− {formatarPreco(total.taxa)}</p>
          </div>
          <div>
            <p className="text-xs uppercase tracking-wider opacity-70">Líquido</p>
            <p className="font-display text-3xl font-bold">{formatarPreco(total.liquido)}</p>
          </div>
        </div>
      </div>

      <div className="bg-[#1D1B18] rounded-lg border border-white/10 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-white/10">
                <th className="text-left px-5 py-3 text-[#A79E8E] font-medium">Produto</th>
                <th className="text-center px-5 py-3 text-[#A79E8E] font-medium">Vendas</th>
                <th className="text-right px-5 py-3 text-[#A79E8E] font-medium">Bruto</th>
                <th className="text-right px-5 py-3 text-[#A79E8E] font-medium">Taxa MP</th>
                <th className="text-right px-5 py-3 text-[#A79E8E] font-medium">Líquido</th>
              </tr>
            </thead>
            <tbody>
              {linhas.map((v) => (
                <tr key={v.produto_id} className="border-b border-white/5 last:border-0">
                  <td className="px-5 py-3">
                    <div className="font-medium text-[#F5F1E8]">{v.nome}</div>
                    {v.slug && <div className="text-[#A79E8E] font-mono text-xs">{v.slug}</div>}
                  </td>
                  <td className="px-5 py-3 text-center text-[#F5F1E8]">{v.quantidade}</td>
                  <td className="px-5 py-3 text-right text-[#F5F1E8]">{formatarPreco(v.bruto)}</td>
                  <td className="px-5 py-3 text-right text-[#A79E8E]">{formatarPreco(v.taxa)}</td>
                  <td className="px-5 py-3 text-right text-[#F2CE84] font-medium">{formatarPreco(v.liquido)}</td>
                </tr>
              ))}
              {linhas.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-5 py-12 text-center text-[#A79E8E]">
                    Nenhum produto cadastrado.
                  </td>
                </tr>
              )}
            </tbody>
            <tfoot>
              <tr className="border-t-2 border-[#C9922E]/40 bg-white/5">
                <td className="px-5 py-3 font-semibold text-[#F5F1E8]">Total geral</td>
                <td className="px-5 py-3 text-center font-semibold text-[#F5F1E8]">{total.quantidade}</td>
                <td className="px-5 py-3 text-right font-semibold text-[#F5F1E8]">{formatarPreco(total.bruto)}</td>
                <td className="px-5 py-3 text-right font-semibold text-[#A79E8E]">{formatarPreco(total.taxa)}</td>
                <td className="px-5 py-3 text-right font-semibold text-[#F2CE84]">{formatarPreco(total.liquido)}</td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    </div>
  );
}

function VendasSkeleton() {
  return (
    <div className="animate-pulse">
      <div className="h-9 w-32 bg-white/10 rounded mb-8" />
      <div className="rounded-xl bg-[#C9922E]/30 h-28 mb-8" />
      <div className="bg-[#1D1B18] rounded-lg border border-white/10 h-96" />
    </div>
  );
}

export default function VendasPage() {
  return (
    <Suspense fallback={<VendasSkeleton />}>
      <VendasContent />
    </Suspense>
  );
}
