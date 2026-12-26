export const instant = false;

import { Suspense } from "react";
import Script from "next/script";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { notFound } from "next/navigation";
import { formatarPreco, precoEfetivo, temPromocao } from "@/lib/utils";
import type { Metadata } from "next";
import CheckoutForm from "./CheckoutForm";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  await connection();
  const { slug } = await params;
  const supabase = await createClient();
  const { data } = await supabase.from("produtos").select("nome, descricao, capa_url").eq("slug", slug).single();

  if (!data) return { title: "Produto não encontrado" };

  return {
    title: `${data.nome} — Photo Stillo`,
    description: data.descricao ?? undefined,
    openGraph: {
      title: `${data.nome} — Photo Stillo`,
      description: data.descricao ?? undefined,
      images: data.capa_url ? [data.capa_url] : [],
    },
  };
}

async function ProdutoContent({ slug }: { slug: string }) {
  await connection();
  const supabase = await createClient();

  const { data: produto } = await supabase
    .from("produtos")
    .select("*")
    .eq("slug", slug)
    .eq("ativo", true)
    .single();

  if (!produto) notFound();

  const preco = produto.preco as number;
  const emPromocao = temPromocao(produto);
  const precoFinal = precoEfetivo(produto);
  const esgotado = produto.estoque != null && produto.estoque <= 0;

  return (
    <main className="mx-auto max-w-5xl px-4 py-10">
      <div className="grid md:grid-cols-2 gap-10 items-start">
        <div>
          {produto.capa_url && (
            <img
              src={produto.capa_url}
              alt={produto.nome}
              className="w-full aspect-[4/3] object-cover rounded-xl mb-6"
            />
          )}

          <h1 className="font-display text-4xl text-[#1A1A18] mb-3 leading-tight">
            {produto.nome}
          </h1>

          {produto.descricao && (
            <p className="text-[#1A1A18]/70 text-base leading-relaxed mb-6 whitespace-pre-line">
              {produto.descricao}
            </p>
          )}

          <div className="bg-white rounded-xl p-5 border border-[#1A1A18]/10">
            <div className="flex items-baseline gap-2 mb-1">
              {emPromocao && (
                <span className="text-[#1A1A18]/40 text-xl line-through">
                  {formatarPreco(preco)}
                </span>
              )}
              <span className="font-display text-3xl text-[#1A1A18]">
                {formatarPreco(precoFinal)}
              </span>
              <span className="text-[#1A1A18]/40 text-sm">à vista no Pix</span>
            </div>
            {emPromocao && (
              <span className="inline-block bg-[#C9922E] text-[#171310] text-xs font-semibold px-2 py-0.5 rounded mb-1">
                Promoção
              </span>
            )}
            <p className="text-xs text-[#1A1A18]/40">
              {produto.slug === "altitude-curso-drone"
                ? "Curso presencial · Certificado incluso"
                : "Entrega imediata · Acesso permanente"}
            </p>
          </div>
        </div>

        <div className="sticky top-6">
          {esgotado ? (
            <div className="bg-white rounded-xl p-6 border border-[#1A1A18]/10 text-center">
              <p className="font-display text-2xl text-[#1A1A18] mb-2">Esgotado</p>
              <p className="text-[#1A1A18]/60 text-sm">
                Este produto está sem estoque no momento. Fale com a gente pelo{" "}
                <a href="mailto:contato@photostillo.com.br" className="text-[#B85C38] hover:underline">
                  contato@photostillo.com.br
                </a>
                .
              </p>
            </div>
          ) : (
            <CheckoutForm
              produto={{ ...produto, preco: precoFinal }}
              mpPublicKey={process.env.NEXT_PUBLIC_MP_PUBLIC_KEY ?? ""}
            />
          )}
        </div>
      </div>
    </main>
  );
}

function ProdutoSkeleton() {
  return (
    <main className="mx-auto max-w-5xl px-4 py-10 animate-pulse">
      <div className="grid md:grid-cols-2 gap-10">
        <div>
          <div className="w-full aspect-[4/3] bg-[#1A1A18]/10 rounded-xl mb-6" />
          <div className="h-10 w-3/4 bg-[#1A1A18]/10 rounded mb-3" />
          <div className="h-4 w-full bg-[#1A1A18]/10 rounded mb-2" />
          <div className="h-4 w-5/6 bg-[#1A1A18]/10 rounded mb-2" />
          <div className="h-4 w-4/6 bg-[#1A1A18]/10 rounded mb-6" />
          <div className="bg-white rounded-xl p-5 border border-[#1A1A18]/10">
            <div className="h-9 w-32 bg-[#1A1A18]/10 rounded" />
          </div>
        </div>
        <div className="bg-white rounded-xl p-6 h-80 border border-[#1A1A18]/10" />
      </div>
    </main>
  );
}

export default async function PaginaProduto({ params }: Props) {
  const { slug } = await params;

  return (
    <div className="min-h-screen bg-[#F2EDE8]">
      <Script
        src="https://sdk.mercadopago.com/js/v2"
        strategy="afterInteractive"
      />
      <header className="border-b border-[#1A1A18]/10 py-4 px-6">
        <div className="mx-auto max-w-5xl flex items-center justify-between">
          <span className="font-display text-lg text-[#1A1A18] tracking-wide">Photo Stillo</span>
          <span className="text-xs text-[#1A1A18]/40">Loja oficial</span>
        </div>
      </header>

      <Suspense fallback={<ProdutoSkeleton />}>
        <ProdutoContent slug={slug} />
      </Suspense>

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
