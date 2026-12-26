"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { slugify } from "@/lib/utils";
import { CATEGORIAS, type Categoria, type Produto } from "@/types";

const inputCls =
  "w-full bg-[#262320] border border-white/10 rounded px-4 py-2.5 text-[#F5F1E8] placeholder:text-[#A79E8E]/50 focus:outline-none focus:border-[#C9922E]";
const labelCls = "block text-sm font-medium text-[#F5F1E8] mb-1";

export default function ProdutoForm({ produto }: { produto?: Produto }) {
  const editando = !!produto;
  const router = useRouter();
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState("");

  const [form, setForm] = useState({
    nome: produto?.nome ?? "",
    slug: produto?.slug ?? "",
    descricao: produto?.descricao ?? "",
    preco: produto ? String(produto.preco) : "",
    preco_promocional: produto?.preco_promocional != null ? String(produto.preco_promocional) : "",
    estoque: produto?.estoque != null ? String(produto.estoque) : "",
    capa_url: produto?.capa_url ?? "",
    arquivo_path: produto?.arquivo_path ?? "",
    ativo: produto?.ativo ?? true,
    categoria: (produto?.categoria ?? "stillo-digital") as Categoria,
  });

  const [uploadingCapa, setUploadingCapa] = useState(false);
  const [uploadingArquivo, setUploadingArquivo] = useState(false);

  function set(campo: string, valor: string | boolean) {
    setForm((f) => ({ ...f, [campo]: valor }));
  }

  async function uploadFile(
    file: File,
    bucket: "capas" | "produtos",
    setCampo: (val: string) => void,
    setLoading: (v: boolean) => void
  ) {
    setLoading(true);
    const path = `${Date.now()}-${file.name.replace(/[^a-zA-Z0-9._-]/g, "-")}`;

    const res = await fetch("/api/admin/upload", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ bucket, path }),
    });

    if (!res.ok) {
      setErro("Erro ao obter URL de upload.");
      setLoading(false);
      return;
    }

    const { signedUrl, token, path: storagePath } = await res.json();

    await fetch(signedUrl, {
      method: "PUT",
      body: file,
      headers: { "Content-Type": file.type },
    });

    if (bucket === "capas") {
      const baseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
      setCampo(`${baseUrl}/storage/v1/object/public/capas/${storagePath ?? path}`);
    } else {
      setCampo(storagePath ?? path);
    }

    setLoading(false);
  }

  async function salvar(e: React.FormEvent) {
    e.preventDefault();
    setErro("");
    setSalvando(true);

    const slug = form.slug || slugify(form.nome);
    const corpo = {
      ...form,
      slug,
      preco: parseFloat(form.preco),
      preco_promocional: form.preco_promocional === "" ? null : parseFloat(form.preco_promocional),
      estoque: form.estoque === "" ? null : parseInt(form.estoque, 10),
    };

    const res = await fetch(
      editando ? `/api/admin/produtos/${produto.id}` : "/api/admin/produtos",
      {
        method: editando ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(corpo),
      }
    );

    setSalvando(false);

    if (!res.ok) {
      const json = await res.json();
      setErro(json.erro ?? "Erro ao salvar produto.");
      return;
    }

    router.push("/admin/produtos");
    router.refresh();
  }

  return (
    <form onSubmit={salvar} className="flex flex-col gap-5">
      <div>
        <label className={labelCls}>Nome *</label>
        <input
          type="text"
          required
          value={form.nome}
          onChange={(e) => {
            set("nome", e.target.value);
            if (!editando && !form.slug) set("slug", slugify(e.target.value));
          }}
          className={inputCls}
        />
      </div>

      <div>
        <label className={labelCls}>Slug (URL)</label>
        <input
          type="text"
          value={form.slug}
          onChange={(e) => set("slug", e.target.value)}
          placeholder={form.nome ? slugify(form.nome) : "gerado-automaticamente"}
          className={`${inputCls} font-mono text-sm`}
        />
        <p className="text-xs text-[#A79E8E] mt-1">
          Ficará em /p/{form.slug || slugify(form.nome) || "slug"}
        </p>
      </div>

      <div>
        <label className={labelCls}>Descrição</label>
        <textarea
          rows={4}
          value={form.descricao}
          onChange={(e) => set("descricao", e.target.value)}
          className={`${inputCls} resize-none`}
        />
      </div>

      <div>
        <label className={labelCls}>Marca *</label>
        <select
          required
          value={form.categoria}
          onChange={(e) => set("categoria", e.target.value as Categoria)}
          className={inputCls}
        >
          {CATEGORIAS.map((c) => (
            <option key={c.value} value={c.value}>{c.label}</option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div>
          <label className={labelCls}>Preço (R$) *</label>
          <input
            type="number"
            required
            step="0.01"
            min="0.01"
            value={form.preco}
            onChange={(e) => set("preco", e.target.value)}
            className={inputCls}
          />
        </div>
        <div>
          <label className={labelCls}>Preço promocional (R$)</label>
          <input
            type="number"
            step="0.01"
            min="0"
            value={form.preco_promocional}
            onChange={(e) => set("preco_promocional", e.target.value)}
            placeholder="Sem promoção"
            className={inputCls}
          />
          <p className="text-xs text-[#A79E8E] mt-1">
            Se preencher (e for menor que o preço), é ele que a loja cobra.
          </p>
        </div>
        <div>
          <label className={labelCls}>Estoque</label>
          <input
            type="number"
            step="1"
            min="0"
            value={form.estoque}
            onChange={(e) => set("estoque", e.target.value)}
            placeholder="Sem controle"
            className={inputCls}
          />
          <p className="text-xs text-[#A79E8E] mt-1">
            Vazio = ilimitado. Zero = esgotado.
          </p>
        </div>
      </div>

      {/* Upload de capa */}
      <div>
        <label className={labelCls}>Imagem de capa</label>
        <input
          type="file"
          accept="image/*"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) uploadFile(file, "capas", (v) => set("capa_url", v), setUploadingCapa);
          }}
          className="block text-sm text-[#A79E8E]"
        />
        {uploadingCapa && <p className="text-xs text-[#F2CE84] mt-1">Enviando…</p>}
        {form.capa_url && (
          <img src={form.capa_url} alt="Capa" className="mt-2 h-24 object-cover rounded" />
        )}
      </div>

      {/* Entrega: URL de acesso ou upload de arquivo */}
      <div>
        <label className={labelCls}>
          URL de acesso (para apps e cursos)
        </label>
        <input
          type="url"
          value={form.arquivo_path.startsWith("http") ? form.arquivo_path : ""}
          onChange={(e) => set("arquivo_path", e.target.value)}
          placeholder="https://app.exemplo.com.br"
          className={`${inputCls} text-sm`}
        />
        <p className="text-xs text-[#A79E8E] mt-1">
          Cole o link do app ou da área de membros. Se preencher aqui, não faça upload abaixo.
        </p>
      </div>

      <div>
        <label className={labelCls}>
          Arquivo do produto (ZIP, PDF etc.)
        </label>
        <input
          type="file"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file)
              uploadFile(file, "produtos", (v) => set("arquivo_path", v), setUploadingArquivo);
          }}
          className="block text-sm text-[#A79E8E]"
        />
        {uploadingArquivo && <p className="text-xs text-[#F2CE84] mt-1">Enviando…</p>}
        {form.arquivo_path && !form.arquivo_path.startsWith("http") && (
          <p className="text-xs text-green-400 mt-1">✓ {form.arquivo_path}</p>
        )}
      </div>

      <div className="flex items-center gap-2">
        <input
          type="checkbox"
          id="ativo"
          checked={form.ativo}
          onChange={(e) => set("ativo", e.target.checked)}
          className="w-4 h-4 accent-[#C9922E]"
        />
        <label htmlFor="ativo" className="text-sm text-[#F5F1E8]">
          Produto ativo (aparece na página de venda)
        </label>
      </div>

      {erro && <p className="text-red-400 text-sm">{erro}</p>}

      <div className="flex gap-3 pt-2">
        <button
          type="submit"
          disabled={salvando || uploadingCapa || uploadingArquivo}
          className="bg-[#C9922E] text-[#171310] px-6 py-2.5 rounded font-semibold hover:bg-[#F2CE84] transition-colors disabled:opacity-50"
        >
          {salvando ? "Salvando…" : editando ? "Salvar alterações" : "Salvar produto"}
        </button>
        <button
          type="button"
          onClick={() => router.back()}
          className="text-[#A79E8E] px-6 py-2.5 rounded hover:text-[#F5F1E8] transition-colors"
        >
          Cancelar
        </button>
      </div>
    </form>
  );
}
