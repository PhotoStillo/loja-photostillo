export const instant = false;

import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { formatarPreco, precoEfetivo, temPromocao } from "@/lib/utils";
import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Loja — Photo Stillo",
  description: "Apps, livros, packs e cursos da Photo Stillo.",
  openGraph: {
    title: "Loja — Photo Stillo",
    description: "Apps, livros, packs e cursos da Photo Stillo.",
  },
};

export default async function Home() {
  await connection();
  const supabase = await createClient();
  const { data: produtos } = await supabase
    .from("produtos")
    .select("id, slug, nome, descricao, preco, preco_promocional, capa_url")
    .eq("ativo", true)
    .order("created_at", { ascending: false });

  return (
    <div className="min-h-screen bg-[#F2EDE8]">
      <header className="border-b border-[#1A1A18]/10 py-4 px-6">
        <div className="mx-auto max-w-5xl flex items-center justify-between">
          <span className="font-display text-lg text-[#1A1A18] tracking-wide">Photo Stillo</span>
          <span className="text-xs text-[#1A1A18]/40">Loja oficial</span>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-12">
        <h1 className="font-display text-4xl text-[#1A1A18] mb-2">Produtos</h1>
        <p className="text-[#1A1A18]/50 mb-10">Apps, livros, packs e cursos da Photo Stillo.</p>

        <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-6">
          {(produtos ?? []).map((p) => (
            <Link
              key={p.id}
              href={`/p/${p.slug}`}
              className="group bg-white rounded-xl overflow-hidden border border-[#1A1A18]/10 hover:border-[#B85C38]/40 transition-colors"
            >
              {p.capa_url ? (
                <img
                  src={p.capa_url}
                  alt={p.nome}
                  className="w-full aspect-[4/3] object-cover group-hover:scale-[1.03] transition-transform duration-300"
                />
              ) : (
                <div className="w-full aspect-[4/3] bg-[#1A1A18]/5" />
              )}
              <div className="p-4">
                <h2 className="font-display text-lg text-[#1A1A18] mb-1 leading-tight">{p.nome}</h2>
                {p.descricao && (
                  <p className="text-[#1A1A18]/50 text-sm line-clamp-2 mb-3">{p.descricao}</p>
                )}
                {temPromocao(p) ? (
                  <span className="flex items-baseline gap-2">
                    <span className="text-[#1A1A18]/40 line-through">{formatarPreco(p.preco)}</span>
                    <span className="font-display text-[#B85C38] text-xl">{formatarPreco(precoEfetivo(p))}</span>
                  </span>
                ) : (
                  <span className="font-display text-[#B85C38] text-xl">{formatarPreco(p.preco)}</span>
                )}
              </div>
            </Link>
          ))}
        </div>
      </main>

      <footer className="border-t border-[#1A1A18]/10 py-8 mt-12">
        <div className="mx-auto max-w-5xl px-4 text-center text-xs text-[#1A1A18]/40 space-y-1">
          <p>Photo Stillo · Rio de Janeiro</p>
          <p>
            <a href="#" className="hover:text-[#B85C38]">Política de privacidade</a>
            {" · "}
            <a href="mailto:contato@photostillo.com.br" className="hover:text-[#B85C38]">
              Suporte
            </a>
          </p>
        </div>
      </footer>
    </div>
  );
}
