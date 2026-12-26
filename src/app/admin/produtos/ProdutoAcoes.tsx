"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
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
    <div className="flex gap-3 text-sm whitespace-nowrap">
      <a
        href={`/p/${produto.slug}`}
        target="_blank"
        rel="noreferrer"
        className="text-[#F2CE84] hover:underline"
      >
        Ver
      </a>
      <Link
        href={`/admin/produtos/${produto.id}`}
        className="text-[#F2CE84] hover:underline"
      >
        Editar
      </Link>
      <button
        onClick={alternarAtivo}
        disabled={carregando}
        className="text-[#F5F1E8]/60 hover:text-[#F5F1E8] transition-colors disabled:opacity-40"
      >
        {produto.ativo ? "Desativar" : "Ativar"}
      </button>
      <button
        onClick={excluir}
        disabled={carregando}
        className="text-red-400 hover:text-red-300 transition-colors disabled:opacity-40"
      >
        Excluir
      </button>
    </div>
  );
}
