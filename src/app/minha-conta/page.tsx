"use client";

import { useState } from "react";
import { formatarPreco, formatarData } from "@/lib/utils";

type PedidoComprado = {
  id: string;
  status: string;
  valor: number;
  paid_at: string | null;
  created_at: string;
  produto: { id: string; nome: string; slug: string; capa_url: string | null } | null;
};

export default function MinhaConta() {
  const [email, setEmail] = useState("");
  const [buscando, setBuscando] = useState(false);
  const [pedidos, setPedidos] = useState<PedidoComprado[] | null>(null);
  const [erro, setErro] = useState("");
  const [baixando, setBaixando] = useState<string | null>(null);

  async function buscar(e: React.FormEvent) {
    e.preventDefault();
    setErro("");
    setBuscando(true);

    const res = await fetch(`/api/minha-conta?email=${encodeURIComponent(email)}`);
    setBuscando(false);

    if (!res.ok) {
      setErro("Erro ao buscar compras.");
      return;
    }

    const data = await res.json();
    setPedidos(data);

    if (!data.length) {
      setErro(`Nenhuma compra encontrada para ${email}.`);
    }
  }

  async function baixar(pedido_id: string) {
    setBaixando(pedido_id);
    setErro("");

    const res = await fetch(
      `/api/download?email=${encodeURIComponent(email)}&pedido_id=${pedido_id}`
    );

    if (!res.ok) {
      setErro("Erro ao gerar link de download.");
      setBaixando(null);
      return;
    }

    const { url } = await res.json();
    setBaixando(null);

    // Abre o download em nova aba
    window.open(url, "_blank");
  }

  return (
    <div className="min-h-screen bg-[#F2EDE8]">
      <header className="border-b border-[#1A1A18]/10 py-4 px-6">
        <div className="mx-auto max-w-2xl flex items-center justify-between">
          <span className="font-display text-lg text-[#1A1A18] tracking-wide">Photo Stillo</span>
          <span className="text-xs text-[#1A1A18]/40">Minha conta</span>
        </div>
      </header>

      <main className="mx-auto max-w-2xl px-4 py-10">
        <h1 className="font-display text-3xl text-[#1A1A18] mb-2">Minha conta</h1>
        <p className="text-[#1A1A18]/60 text-sm mb-8">
          Digite o e-mail usado na compra para acessar seus produtos.
        </p>

        <form onSubmit={buscar} className="flex gap-3 mb-8">
          <input
            type="email"
            required
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              setPedidos(null);
              setErro("");
            }}
            placeholder="seu@email.com"
            className="flex-1 border border-[#1A1A18]/20 rounded-lg px-4 py-3 text-[#1A1A18] focus:outline-none focus:border-[#B85C38] bg-white"
          />
          <button
            type="submit"
            disabled={buscando}
            className="bg-[#B85C38] text-[#F2EDE8] px-5 py-3 rounded-lg font-medium hover:bg-[#9A4A2A] transition-colors disabled:opacity-50 shrink-0"
          >
            {buscando ? "Buscando…" : "Acessar"}
          </button>
        </form>

        {erro && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6 text-red-700 text-sm">
            {erro}
          </div>
        )}

        {pedidos && pedidos.length > 0 && (
          <div className="space-y-4">
            {pedidos.map((pedido) => (
              <div
                key={pedido.id}
                className="bg-white rounded-xl border border-[#1A1A18]/10 p-5 flex gap-4 items-start"
              >
                {pedido.produto?.capa_url && (
                  <img
                    src={pedido.produto.capa_url}
                    alt={pedido.produto.nome}
                    className="w-20 h-20 object-cover rounded-lg shrink-0"
                  />
                )}
                <div className="flex-1 min-w-0">
                  <h3 className="font-display text-lg text-[#1A1A18] mb-0.5">
                    {pedido.produto?.nome ?? "Produto"}
                  </h3>
                  <p className="text-[#1A1A18]/40 text-xs mb-3">
                    {pedido.paid_at
                      ? `Comprado em ${formatarData(pedido.paid_at)}`
                      : formatarData(pedido.created_at)}{" "}
                    · {formatarPreco(pedido.valor)}
                  </p>
                  <button
                    onClick={() => baixar(pedido.id)}
                    disabled={baixando === pedido.id}
                    className="bg-[#B85C38] text-[#F2EDE8] px-4 py-2 rounded text-sm font-medium hover:bg-[#9A4A2A] transition-colors disabled:opacity-50"
                  >
                    {baixando === pedido.id ? "Gerando link…" : "↓ Baixar"}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
