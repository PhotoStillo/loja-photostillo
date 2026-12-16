"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { slugify } from "@/lib/utils";
import { CATEGORIAS, type Categoria } from "@/types";

export default function NovoProduto() {
  const router = useRouter();
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState("");

  const [form, setForm] = useState({
    nome: "",
    slug: "",
    descricao: "",
    preco: "",
    capa_url: "",
    arquivo_path: "",
    ativo: true,
    categoria: "stillo-digital" as Categoria,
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
      // URL pública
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

    const res = await fetch("/api/admin/produtos", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, slug, preco: parseFloat(form.preco) }),
    });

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
    <div className="max-w-2xl">
      <h1 className="font-display text-3xl text-[#1A1A18] mb-8">Novo produto</h1>

      <form onSubmit={salvar} className="flex flex-col gap-5">
        <div>
          <label className="block text-sm font-medium text-[#1A1A18] mb-1">Nome *</label>
          <input
            type="text"
            required
            value={form.nome}
            onChange={(e) => {
              set("nome", e.target.value);
              if (!form.slug) set("slug", slugify(e.target.value));
            }}
            className="w-full border border-[#1A1A18]/20 rounded px-4 py-2.5 focus:outline-none focus:border-[#B85C38]"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-[#1A1A18] mb-1">Slug (URL)</label>
          <input
            type="text"
            value={form.slug}
            onChange={(e) => set("slug", e.target.value)}
            placeholder={form.nome ? slugify(form.nome) : "gerado-automaticamente"}
            className="w-full border border-[#1A1A18]/20 rounded px-4 py-2.5 font-mono text-sm focus:outline-none focus:border-[#B85C38]"
          />
          <p className="text-xs text-[#1A1A18]/40 mt-1">
            Ficará em /p/{form.slug || slugify(form.nome) || "slug"}
          </p>
        </div>

        <div>
          <label className="block text-sm font-medium text-[#1A1A18] mb-1">Descrição</label>
          <textarea
            rows={4}
            value={form.descricao}
            onChange={(e) => set("descricao", e.target.value)}
            className="w-full border border-[#1A1A18]/20 rounded px-4 py-2.5 focus:outline-none focus:border-[#B85C38] resize-none"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-[#1A1A18] mb-1">Marca *</label>
          <select
            required
            value={form.categoria}
            onChange={(e) => set("categoria", e.target.value as Categoria)}
            className="w-full border border-[#1A1A18]/20 rounded px-4 py-2.5 focus:outline-none focus:border-[#B85C38] bg-white"
          >
            {CATEGORIAS.map((c) => (
              <option key={c.value} value={c.value}>{c.label}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-[#1A1A18] mb-1">Preço (R$) *</label>
          <input
            type="number"
            required
            step="0.01"
            min="1"
            value={form.preco}
            onChange={(e) => set("preco", e.target.value)}
            className="w-full border border-[#1A1A18]/20 rounded px-4 py-2.5 focus:outline-none focus:border-[#B85C38]"
          />
        </div>

        {/* Upload de capa */}
        <div>
          <label className="block text-sm font-medium text-[#1A1A18] mb-1">Imagem de capa</label>
          <input
            type="file"
            accept="image/*"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) uploadFile(file, "capas", (v) => set("capa_url", v), setUploadingCapa);
            }}
            className="block text-sm text-[#1A1A18]/60"
          />
          {uploadingCapa && <p className="text-xs text-[#B85C38] mt-1">Enviando…</p>}
          {form.capa_url && (
            <img src={form.capa_url} alt="Capa" className="mt-2 h-24 object-cover rounded" />
          )}
        </div>

        {/* Entrega: URL de acesso ou upload de arquivo */}
        <div>
          <label className="block text-sm font-medium text-[#1A1A18] mb-1">
            URL de acesso (para apps e cursos)
          </label>
          <input
            type="url"
            value={form.arquivo_path.startsWith("http") ? form.arquivo_path : ""}
            onChange={(e) => set("arquivo_path", e.target.value)}
            placeholder="https://app.exemplo.com.br"
            className="w-full border border-[#1A1A18]/20 rounded px-4 py-2.5 focus:outline-none focus:border-[#B85C38] text-sm"
          />
          <p className="text-xs text-[#1A1A18]/40 mt-1">
            Cole o link do app ou da área de membros. Se preencher aqui, não faça upload abaixo.
          </p>
        </div>

        <div>
          <label className="block text-sm font-medium text-[#1A1A18] mb-1">
            Arquivo do produto (ZIP, PDF etc.)
          </label>
          <input
            type="file"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file)
                uploadFile(file, "produtos", (v) => set("arquivo_path", v), setUploadingArquivo);
            }}
            className="block text-sm text-[#1A1A18]/60"
          />
          {uploadingArquivo && <p className="text-xs text-[#B85C38] mt-1">Enviando…</p>}
          {form.arquivo_path && !form.arquivo_path.startsWith("http") && (
            <p className="text-xs text-green-700 mt-1">✓ {form.arquivo_path}</p>
          )}
        </div>

        <div className="flex items-center gap-2">
          <input
            type="checkbox"
            id="ativo"
            checked={form.ativo}
            onChange={(e) => set("ativo", e.target.checked)}
            className="w-4 h-4 accent-[#B85C38]"
          />
          <label htmlFor="ativo" className="text-sm text-[#1A1A18]">
            Produto ativo (aparece na página de venda)
          </label>
        </div>

        {erro && <p className="text-red-600 text-sm">{erro}</p>}

        <div className="flex gap-3 pt-2">
          <button
            type="submit"
            disabled={salvando || uploadingCapa || uploadingArquivo}
            className="bg-[#B85C38] text-[#F2EDE8] px-6 py-2.5 rounded font-medium hover:bg-[#9A4A2A] transition-colors disabled:opacity-50"
          >
            {salvando ? "Salvando…" : "Salvar produto"}
          </button>
          <button
            type="button"
            onClick={() => router.back()}
            className="text-[#1A1A18]/60 px-6 py-2.5 rounded hover:text-[#1A1A18] transition-colors"
          >
            Cancelar
          </button>
        </div>
      </form>
    </div>
  );
}
