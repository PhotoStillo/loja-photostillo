import ProdutoForm from "../ProdutoForm";

export default function NovoProduto() {
  return (
    <div className="max-w-2xl">
      <h1 className="font-display text-3xl text-[#F5F1E8] mb-8">Novo produto</h1>
      <ProdutoForm />
    </div>
  );
}
