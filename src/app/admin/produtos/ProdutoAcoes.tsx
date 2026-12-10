"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { Produto } from "@/types";

export default function ProdutoAcoes({ produto }: { produto: Produto }) {
  const [carregando, setCarregando] = useState(false);
  const router = useRouter();

  async function alternarAtivo() {
    setCarregando(true);
    await fetch(`/api/admin/produtos/${produto.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ativo: !produto.ativo }),
    });
    router.refresh();
    setCarregando(false);
  }

  async function excluir() {
    if (!confirm(`Excluir "${produto.nome}"? Essa ação não pode ser desfeita.`)) return;
    setCarregando(true);
    await fetch(`/api/admin/produtos/${produto.id}`, { method: "DELETE" });
    router.refresh();
    setCarregando(false);
  }

  return (
    <div className="flex gap-3 text-sm">
      <a
        href={`/p/${produto.slug}`}
        target="_blank"
        rel="noreferrer"
        className="text-[#B85C38] hover:underline"
      >
        Ver
      </a>
      <button
        onClick={alternarAtivo}
        disabled={carregando}
        className="text-[#1A1A18]/60 hover:text-[#1A1A18] transition-colors disabled:opacity-40"
      >
        {produto.ativo ? "Desativar" : "Ativar"}
      </button>
      <button
        onClick={excluir}
        disabled={carregando}
        className="text-red-500 hover:text-red-700 transition-colors disabled:opacity-40"
      >
        Excluir
      </button>
    </div>
  );
}
