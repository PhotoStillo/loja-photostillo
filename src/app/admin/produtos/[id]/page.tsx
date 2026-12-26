export const instant = false;

import { Suspense } from "react";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import { createServiceClient } from "@/lib/supabase/server";
import type { Produto } from "@/types";
import ProdutoForm from "../ProdutoForm";

type Props = { params: Promise<{ id: string }> };

async function EditarContent({ id }: { id: string }) {
  await connection();
  const supabase = createServiceClient();
  const { data: produto } = await supabase
    .from("produtos")
    .select("*")
    .eq("id", id)
    .single();

  if (!produto) notFound();

  return (
    <div className="max-w-2xl">
      <h1 className="font-display text-3xl text-[#F5F1E8] mb-2">Editar produto</h1>
      <p className="text-[#A79E8E] text-sm mb-8">{(produto as Produto).nome}</p>
      <ProdutoForm produto={produto as Produto} />
    </div>
  );
}

export default async function EditarProduto({ params }: Props) {
  const { id } = await params;
  return (
    <Suspense
      fallback={
        <div className="animate-pulse max-w-2xl">
          <div className="h-9 w-48 bg-white/10 rounded mb-8" />
          <div className="h-64 bg-white/5 rounded" />
        </div>
      }
    >
      <EditarContent id={id} />
    </Suspense>
  );
}
