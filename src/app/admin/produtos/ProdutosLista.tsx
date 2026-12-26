"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { formatarPreco, precoEfetivo, temPromocao } from "@/lib/utils";
import { CATEGORIAS, type Produto } from "@/types";
import ProdutoAcoes from "./ProdutoAcoes";

export type VendaProduto = {
  quantidade: number;
  bruto: number;
  taxa: number;
  liquido: number;
};

const checkCls = "w-4 h-4 accent-[#C9922E] cursor-pointer";

export default function ProdutosLista({
  produtos,
  vendas,
}: {
  produtos: Produto[];
  vendas: Record<string, VendaProduto>;
}) {
  const router = useRouter();
  const [selecionados, setSelecionados] = useState<Set<string>>(new Set());
  const [modal, setModal] = useState<Produto[] | null>(null);
  const [excluindo, setExcluindo] = useState(false);
  const selectAllRef = useRef<HTMLInputElement>(null);

  const grupos = useMemo(
    () =>
      CATEGORIAS.map((cat) => ({
        ...cat,
        produtos: produtos.filter((p) => p.categoria === cat.value),
      })).filter((g) => g.produtos.length > 0),
    [produtos]
  );

  const total = produtos.length;
  const qtdSel = selecionados.size;
  const todosSel = total > 0 && qtdSel === total;
  const parcial = qtdSel > 0 && qtdSel < total;

  useEffect(() => {
    if (selectAllRef.current) {
      selectAllRef.current.indeterminate = parcial;
    }
  }, [parcial]);

  function alternar(id: string) {
    setSelecionados((atual) => {
      const novo = new Set(atual);
      if (novo.has(id)) novo.delete(id);
      else novo.add(id);
      return novo;
    });
  }

  function alternarTodos() {
    setSelecionados(todosSel ? new Set() : new Set(produtos.map((p) => p.id)));
  }

  async function confirmarExclusao() {
    if (!modal) return;
    setExcluindo(true);
    await Promise.all(
      modal.map((p) =>
        fetch(`/api/admin/produtos/${p.id}`, { method: "DELETE" }).catch(() => null)
      )
    );
    setExcluindo(false);
    setModal(null);
    setSelecionados(new Set());
    router.refresh();
  }

  return (
    <div>
      {/* Barra de seleção em massa */}
      <div className="flex flex-wrap items-center gap-4 mb-6 bg-[#1D1B18] border border-white/10 rounded-lg px-5 py-3">
        <label className="flex items-center gap-2 text-sm text-[#F5F1E8] cursor-pointer">
          <input
            ref={selectAllRef}
            type="checkbox"
            checked={todosSel}
            onChange={alternarTodos}
            className={checkCls}
          />
          Selecionar todos
        </label>
        <span className="text-sm text-[#A79E8E]">
          {qtdSel > 0 ? `${qtdSel} de ${total} selecionado${qtdSel !== 1 ? "s" : ""}` : `${total} produto${total !== 1 ? "s" : ""}`}
        </span>
        <div className="flex gap-2 ml-auto">
          <button
            onClick={() => setModal(produtos.filter((p) => selecionados.has(p.id)))}
            disabled={qtdSel === 0}
            className="bg-red-900/40 text-red-300 border border-red-500/30 px-4 py-1.5 rounded text-sm hover:bg-red-900/60 transition-colors disabled:opacity-40"
          >
            Excluir selecionados
          </button>
          <button
            onClick={() => setModal(produtos)}
            disabled={total === 0}
            className="bg-red-900/40 text-red-300 border border-red-500/30 px-4 py-1.5 rounded text-sm hover:bg-red-900/60 transition-colors disabled:opacity-40"
          >
            Excluir tudo
          </button>
        </div>
      </div>

      {grupos.length === 0 && (
        <div className="bg-[#1D1B18] rounded-lg border border-white/10 px-5 py-12 text-center text-[#A79E8E]">
          Nenhum produto cadastrado.{" "}
          <Link href="/admin/produtos/novo" className="text-[#F2CE84] hover:underline">
            Criar o primeiro
          </Link>
        </div>
      )}

      {grupos.map((grupo) => (
        <div key={grupo.value} className="mb-8">
          <h2 className="text-xs font-semibold uppercase tracking-widest text-[#A79E8E] mb-3">
            {grupo.label} · {grupo.produtos.length} produto{grupo.produtos.length !== 1 ? "s" : ""}
          </h2>
          <div className="bg-[#1D1B18] rounded-lg border border-white/10 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-white/10">
                    <th className="px-5 py-3 w-10"></th>
                    <th className="text-left px-5 py-3 text-[#A79E8E] font-medium">Nome</th>
                    <th className="text-left px-5 py-3 text-[#A79E8E] font-medium hidden md:table-cell">Slug</th>
                    <th className="text-right px-5 py-3 text-[#A79E8E] font-medium">Preço</th>
                    <th className="text-center px-5 py-3 text-[#A79E8E] font-medium">Estoque</th>
                    <th className="text-left px-5 py-3 text-[#A79E8E] font-medium">Vendas</th>
                    <th className="text-left px-5 py-3 text-[#A79E8E] font-medium">Status</th>
                    <th className="text-left px-5 py-3 text-[#A79E8E] font-medium">Ações</th>
                  </tr>
                </thead>
                <tbody>
                  {grupo.produtos.map((p) => {
                    const v = vendas[p.id];
                    return (
                      <tr key={p.id} className="border-b border-white/5 last:border-0">
                        <td className="px-5 py-4">
                          <input
                            type="checkbox"
                            checked={selecionados.has(p.id)}
                            onChange={() => alternar(p.id)}
                            className={checkCls}
                            aria-label={`Selecionar ${p.nome}`}
                          />
                        </td>
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            {p.capa_url && (
                              <img
                                src={p.capa_url}
                                alt={p.nome}
                                className="w-10 h-10 object-cover rounded flex-shrink-0"
                              />
                            )}
                            <span className="font-medium text-[#F5F1E8] leading-tight">{p.nome}</span>
                          </div>
                        </td>
                        <td className="px-5 py-4 text-[#A79E8E] font-mono text-xs hidden md:table-cell">{p.slug}</td>
                        <td className="px-5 py-4 text-right whitespace-nowrap">
                          {temPromocao(p) ? (
                            <span>
                              <span className="text-[#A79E8E] line-through mr-2">{formatarPreco(p.preco)}</span>
                              <span className="text-[#F2CE84] font-medium">{formatarPreco(precoEfetivo(p))}</span>
                            </span>
                          ) : (
                            <span className="text-[#F5F1E8] font-medium">{formatarPreco(p.preco)}</span>
                          )}
                        </td>
                        <td className="px-5 py-4 text-center text-[#F5F1E8]/80 whitespace-nowrap">
                          {p.estoque === null ? "—" : p.estoque === 0 ? (
                            <span className="text-red-400 font-medium">Esgotado</span>
                          ) : (
                            p.estoque
                          )}
                        </td>
                        <td className="px-5 py-4 whitespace-nowrap">
                          {v ? (
                            <span className="text-[#F5F1E8]/80">
                              {v.quantidade} venda{v.quantidade !== 1 ? "s" : ""}
                              <span className="block text-xs text-[#A79E8E]">
                                {formatarPreco(v.bruto)} bruto · {formatarPreco(v.liquido)} líq.
                              </span>
                            </span>
                          ) : (
                            <span className="text-[#A79E8E]">—</span>
                          )}
                        </td>
                        <td className="px-5 py-4">
                          <span
                            className={`px-2 py-0.5 rounded text-xs font-medium ${
                              p.ativo
                                ? "text-green-300 bg-green-900/30"
                                : "text-[#A79E8E] bg-white/5"
                            }`}
                          >
                            {p.ativo ? "Ativo" : "Inativo"}
                          </span>
                        </td>
                        <td className="px-5 py-4">
                          <ProdutoAcoes produto={p} />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ))}

      {/* Modal de confirmação de exclusão em massa */}
      {modal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-4">
          <div className="bg-[#1D1B18] border border-[#C9922E]/40 rounded-xl max-w-lg w-full p-6 max-h-[85vh] flex flex-col">
            <h3 className="font-display text-xl text-[#F5F1E8] mb-2">
              Excluir {modal.length} produto{modal.length !== 1 ? "s" : ""}?
            </h3>
            <p className="text-sm text-[#A79E8E] mb-4">
              Essa ação não pode ser desfeita. Os produtos abaixo serão apagados da loja:
            </p>
            <ul className="text-sm text-[#F5F1E8] space-y-1 overflow-y-auto mb-6 pr-2">
              {modal.map((p) => (
                <li key={p.id} className="border-b border-white/5 pb-1">
                  {p.nome} <span className="text-[#A79E8E] font-mono text-xs">({p.slug})</span>
                </li>
              ))}
            </ul>
            <div className="flex gap-3 justify-end">
              <button
                onClick={() => setModal(null)}
                disabled={excluindo}
                className="px-5 py-2 rounded text-sm text-[#A79E8E] hover:text-[#F5F1E8] transition-colors disabled:opacity-40"
              >
                Cancelar
              </button>
              <button
                onClick={confirmarExclusao}
                disabled={excluindo}
                className="bg-red-600 text-white px-5 py-2 rounded text-sm font-medium hover:bg-red-500 transition-colors disabled:opacity-50"
              >
                {excluindo ? "Excluindo…" : `Excluir ${modal.length} produto${modal.length !== 1 ? "s" : ""}`}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
