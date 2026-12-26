import { createServiceClient } from "@/lib/supabase/server";

export type ResumoVendas = {
  quantidade: number;
  bruto: number;
  taxa: number;
  liquido: number;
};

export type VendaPorProduto = ResumoVendas & {
  produto_id: string;
  nome: string;
  slug: string;
};

type PedidoAprovado = {
  produto_id: string;
  valor: number;
  mp_taxa: number | null;
  mp_liquido: number | null;
};

function somar(into: ResumoVendas, ped: PedidoAprovado) {
  const valor = Number(ped.valor) || 0;
  const taxa = Number(ped.mp_taxa) || 0;
  into.quantidade += 1;
  into.bruto += valor;
  into.taxa += taxa;
  // Pedidos antigos sem líquido gravado: estima como bruto − taxa
  into.liquido += ped.mp_liquido != null ? Number(ped.mp_liquido) : valor - taxa;
}

const vazio = (): ResumoVendas => ({ quantidade: 0, bruto: 0, taxa: 0, liquido: 0 });

/** Totais gerais de vendas aprovadas (para a faixa no topo do admin). */
export async function resumoGeralVendas(): Promise<ResumoVendas> {
  const supabase = createServiceClient();
  const { data } = await supabase
    .from("pedidos")
    .select("produto_id, valor, mp_taxa, mp_liquido")
    .eq("status", "aprovado");

  const total = vazio();
  for (const ped of (data ?? []) as PedidoAprovado[]) somar(total, ped);
  return total;
}

/** Vendas aprovadas agrupadas por produto (inclui produtos sem vendas). */
export async function vendasPorProduto(): Promise<VendaPorProduto[]> {
  const supabase = createServiceClient();
  const [{ data: produtos }, { data: pedidos }] = await Promise.all([
    supabase.from("produtos").select("id, nome, slug").order("nome", { ascending: true }),
    supabase
      .from("pedidos")
      .select("produto_id, valor, mp_taxa, mp_liquido")
      .eq("status", "aprovado"),
  ]);

  const mapa = new Map<string, VendaPorProduto>();
  for (const p of (produtos ?? []) as Array<{ id: string; nome: string; slug: string }>) {
    mapa.set(p.id, { produto_id: p.id, nome: p.nome, slug: p.slug, ...vazio() });
  }
  for (const ped of (pedidos ?? []) as PedidoAprovado[]) {
    let v = mapa.get(ped.produto_id);
    if (!v) {
      v = { produto_id: ped.produto_id, nome: "(produto excluído)", slug: "", ...vazio() };
      mapa.set(ped.produto_id, v);
    }
    somar(v, ped);
  }

  return [...mapa.values()].sort((a, b) => b.bruto - a.bruto);
}
