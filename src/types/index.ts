export type Categoria = "photo-stillo" | "stillo-digital" | "recreio-business";

export const CATEGORIAS: { value: Categoria; label: string }[] = [
  { value: "photo-stillo", label: "Photo Stillo" },
  { value: "stillo-digital", label: "Stillo Digital" },
  { value: "recreio-business", label: "Recreio Business" },
];

export type Produto = {
  id: string;
  slug: string;
  nome: string;
  descricao: string | null;
  preco: number;
  preco_promocional: number | null;
  estoque: number | null;
  arquivo_path: string | null;
  capa_url: string | null;
  ativo: boolean;
  categoria: Categoria;
  created_at: string;
};

export type StatusPedido = "pendente" | "aprovado" | "cancelado" | "reembolsado";

export type Pedido = {
  id: string;
  produto_id: string;
  cliente_nome: string;
  cliente_email: string;
  cliente_cpf: string;
  valor: number;
  status: StatusPedido;
  mp_payment_id: string | null;
  mp_payment_type: string | null;
  mp_taxa: number | null;
  mp_liquido: number | null;
  mp_qr_code: string | null;
  mp_qr_code_base64: string | null;
  created_at: string;
  paid_at: string | null;
  produto?: Produto;
};

export type Acesso = {
  id: string;
  pedido_id: string;
  produto_id: string;
  cliente_email: string;
  download_count: number;
  created_at: string;
  last_download: string | null;
  produto?: Produto;
};

export type CheckoutData = {
  nome: string;
  email: string;
  cpf: string;
  metodo: "pix" | "credit_card";
  produto_id: string;
  produto_slug: string;
};
