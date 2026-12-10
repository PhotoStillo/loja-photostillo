"use client";

import { useState } from "react";
import { formatarPreco, validarCPF, formatarCPF } from "@/lib/utils";
import type { Produto } from "@/types";

type Etapa = "formulario" | "pix" | "sucesso";

export default function CheckoutForm({ produto }: { produto: Produto }) {
  const [etapa, setEtapa] = useState<Etapa>("formulario");
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState("");

  const [form, setForm] = useState({
    nome: "",
    email: "",
    cpf: "",
    lgpd: false,
  });

  // Dados do Pix após criação
  const [pix, setPix] = useState<{
    pedido_id: string;
    qr_code: string;
    qr_code_base64: string;
  } | null>(null);

  // Polling de confirmação
  const [verificando, setVerificando] = useState(false);

  function set(campo: string, valor: string | boolean) {
    setForm((f) => ({ ...f, [campo]: valor }));
  }

  async function verificarPagamento(pedido_id: string) {
    setVerificando(true);
    const max = 60; // até 5 minutos (5s por verificação)
    let tentativas = 0;

    const intervalo = setInterval(async () => {
      tentativas++;
      try {
        const res = await fetch(`/api/checkout/status?pedido_id=${pedido_id}`);
        const json = await res.json();
        if (json.status === "aprovado") {
          clearInterval(intervalo);
          setVerificando(false);
          setEtapa("sucesso");
        }
      } catch {
        // Silencia erros de polling
      }
      if (tentativas >= max) {
        clearInterval(intervalo);
        setVerificando(false);
      }
    }, 5000);
  }

  async function gerarPix(e: React.FormEvent) {
    e.preventDefault();
    setErro("");

    if (!validarCPF(form.cpf)) {
      setErro("CPF inválido.");
      return;
    }
    if (!form.lgpd) {
      setErro("Aceite a Política de Privacidade para continuar.");
      return;
    }

    setCarregando(true);

    const res = await fetch("/api/checkout", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        nome: form.nome,
        email: form.email,
        cpf: form.cpf.replace(/\D/g, ""),
        produto_id: produto.id,
        metodo: "pix",
      }),
    });

    setCarregando(false);

    if (!res.ok) {
      const json = await res.json();
      setErro(json.erro ?? "Erro ao gerar o Pix. Tente novamente.");
      return;
    }

    const json = await res.json();
    setPix({
      pedido_id: json.pedido_id,
      qr_code: json.qr_code,
      qr_code_base64: json.qr_code_base64,
    });
    setEtapa("pix");
    verificarPagamento(json.pedido_id);
  }

  if (etapa === "sucesso") {
    return (
      <div className="bg-white rounded-xl p-7 border border-[#1A1A18]/10 text-center">
        <div className="text-4xl mb-4">🎉</div>
        <h2 className="font-display text-2xl text-[#1A1A18] mb-2">Pagamento confirmado!</h2>
        <p className="text-[#1A1A18]/60 text-sm mb-6">
          Enviamos o link de download para <strong>{form.email}</strong>.<br />
          Verifique sua caixa de entrada (e o spam).
        </p>
        <a
          href="/minha-conta"
          className="inline-block bg-[#B85C38] text-[#F2EDE8] px-6 py-3 rounded font-medium hover:bg-[#9A4A2A] transition-colors"
        >
          Ir para minha conta
        </a>
      </div>
    );
  }

  if (etapa === "pix" && pix) {
    return (
      <div className="bg-white rounded-xl p-7 border border-[#1A1A18]/10">
        <h2 className="font-display text-2xl text-[#1A1A18] mb-1">Pague via Pix</h2>
        <p className="text-[#1A1A18]/50 text-sm mb-5">
          Escaneie o QR Code ou copie o código abaixo. O acesso é liberado em segundos após o pagamento.
        </p>

        {pix.qr_code_base64 && (
          <div className="flex justify-center mb-5">
            <img
              src={`data:image/png;base64,${pix.qr_code_base64}`}
              alt="QR Code Pix"
              className="w-48 h-48 rounded-lg border border-[#1A1A18]/10"
            />
          </div>
        )}

        {pix.qr_code && (
          <div>
            <p className="text-xs text-[#1A1A18]/40 mb-1">Pix Copia e Cola</p>
            <div className="flex gap-2">
              <input
                readOnly
                value={pix.qr_code}
                className="flex-1 text-xs border border-[#1A1A18]/20 rounded px-3 py-2 bg-[#F2EDE8] text-[#1A1A18] font-mono truncate"
              />
              <button
                onClick={() => navigator.clipboard.writeText(pix.qr_code)}
                className="shrink-0 bg-[#1A1A18] text-[#F2EDE8] px-3 py-2 rounded text-xs hover:bg-[#333] transition-colors"
              >
                Copiar
              </button>
            </div>
          </div>
        )}

        <div className="mt-6 p-4 bg-[#F2EDE8] rounded-lg flex items-center gap-3">
          {verificando ? (
            <>
              <div className="w-4 h-4 border-2 border-[#B85C38] border-t-transparent rounded-full animate-spin shrink-0" />
              <p className="text-sm text-[#1A1A18]/60">Aguardando confirmação do pagamento…</p>
            </>
          ) : (
            <p className="text-sm text-[#1A1A18]/60">
              Verifique seu e-mail após pagar.
            </p>
          )}
        </div>

        <p className="text-xs text-[#1A1A18]/30 mt-4 text-center">
          Valor: {formatarPreco(produto.preco)}
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl p-7 border border-[#1A1A18]/10">
      <h2 className="font-display text-2xl text-[#1A1A18] mb-1">Finalizar compra</h2>
      <p className="text-[#1A1A18]/50 text-sm mb-6">
        {formatarPreco(produto.preco)} · Pix
      </p>

      <form onSubmit={gerarPix} className="flex flex-col gap-4">
        <div>
          <label className="block text-xs font-medium text-[#1A1A18]/60 mb-1 uppercase tracking-wide">
            Nome completo
          </label>
          <input
            type="text"
            required
            value={form.nome}
            onChange={(e) => set("nome", e.target.value)}
            placeholder="Seu nome"
            className="w-full border border-[#1A1A18]/20 rounded px-4 py-3 text-[#1A1A18] focus:outline-none focus:border-[#B85C38] transition-colors"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-[#1A1A18]/60 mb-1 uppercase tracking-wide">
            E-mail
          </label>
          <input
            type="email"
            required
            value={form.email}
            onChange={(e) => set("email", e.target.value)}
            placeholder="seu@email.com"
            className="w-full border border-[#1A1A18]/20 rounded px-4 py-3 text-[#1A1A18] focus:outline-none focus:border-[#B85C38] transition-colors"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-[#1A1A18]/60 mb-1 uppercase tracking-wide">
            CPF
          </label>
          <input
            type="text"
            required
            inputMode="numeric"
            value={form.cpf}
            onChange={(e) => {
              const v = formatarCPF(e.target.value);
              set("cpf", v);
            }}
            placeholder="000.000.000-00"
            maxLength={14}
            className="w-full border border-[#1A1A18]/20 rounded px-4 py-3 text-[#1A1A18] focus:outline-none focus:border-[#B85C38] transition-colors"
          />
        </div>

        <div className="flex items-start gap-2 pt-1">
          <input
            type="checkbox"
            id="lgpd"
            checked={form.lgpd}
            onChange={(e) => set("lgpd", e.target.checked)}
            className="mt-0.5 w-4 h-4 accent-[#B85C38] shrink-0"
          />
          <label htmlFor="lgpd" className="text-xs text-[#1A1A18]/50 leading-relaxed">
            Concordo com a{" "}
            <a href="#" className="text-[#B85C38] hover:underline">
              Política de Privacidade
            </a>{" "}
            e autorizo o uso dos meus dados para processamento da compra.
          </label>
        </div>

        {erro && <p className="text-red-600 text-sm">{erro}</p>}

        <button
          type="submit"
          disabled={carregando}
          className="w-full bg-[#B85C38] text-[#F2EDE8] py-4 rounded-lg font-medium text-base hover:bg-[#9A4A2A] transition-colors disabled:opacity-50 mt-2"
        >
          {carregando ? "Gerando Pix…" : `Pagar ${formatarPreco(produto.preco)} via Pix`}
        </button>
      </form>

      <div className="mt-5 flex flex-col items-center gap-2 text-xs text-[#1A1A18]/30">
        <div className="flex items-center gap-2">
          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
          </svg>
          Compra segura · MercadoPago
        </div>
        <p className="text-center">Cartão de crédito e boleto em breve.</p>
      </div>
    </div>
  );
}
