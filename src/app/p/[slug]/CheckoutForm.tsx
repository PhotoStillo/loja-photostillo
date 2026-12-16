"use client";

import { useState, useEffect, useRef } from "react";
import { formatarPreco, validarCPF, formatarCPF } from "@/lib/utils";
import type { Produto } from "@/types";

type Etapa = "formulario" | "pix-qr" | "cartao-brick" | "boleto-codigo" | "sucesso";
type Metodo = "pix" | "cartao" | "boleto";

export default function CheckoutForm({
  produto,
  mpPublicKey,
}: {
  produto: Produto;
  mpPublicKey: string;
}) {
  const [etapa, setEtapa] = useState<Etapa>("formulario");
  const [metodo, setMetodo] = useState<Metodo>("pix");
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState("");

  const [form, setForm] = useState({
    nome: "",
    email: "",
    cpf: "",
    lgpd: false,
  });

  const [endereco, setEndereco] = useState({
    cep: "",
    rua: "",
    numero: "",
    bairro: "",
    cidade: "",
    uf: "",
  });

  const [pix, setPix] = useState<{
    pedido_id: string;
    qr_code: string;
    qr_code_base64: string;
  } | null>(null);

  const [boletoData, setBoletoData] = useState<{
    pedido_id: string;
    barcode: string;
    pdf_url?: string;
  } | null>(null);

  const [verificando, setVerificando] = useState(false);
  const brickRef = useRef<any>(null);

  function setF(campo: string, valor: string | boolean) {
    setForm((f) => ({ ...f, [campo]: valor }));
  }

  async function buscarCep(cep: string) {
    const limpo = cep.replace(/\D/g, "");
    if (limpo.length !== 8) return;
    try {
      const res = await fetch(`https://viacep.com.br/ws/${limpo}/json/`);
      const data = await res.json();
      if (!data.erro) {
        setEndereco((e) => ({
          ...e,
          rua: data.logradouro ?? "",
          bairro: data.bairro ?? "",
          cidade: data.localidade ?? "",
          uf: data.uf ?? "",
        }));
      }
    } catch {}
  }

  function validarFormulario() {
    if (!validarCPF(form.cpf)) {
      setErro("CPF inválido.");
      return false;
    }
    if (!form.lgpd) {
      setErro("Aceite a Política de Privacidade para continuar.");
      return false;
    }
    setErro("");
    return true;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!validarFormulario()) return;

    if (metodo === "cartao") {
      setEtapa("cartao-brick");
      return;
    }

    setCarregando(true);

    const body: Record<string, unknown> = {
      nome: form.nome,
      email: form.email,
      cpf: form.cpf.replace(/\D/g, ""),
      produto_id: produto.id,
      metodo,
    };

    if (metodo === "boleto") {
      body.endereco = endereco;
    }

    const res = await fetch("/api/checkout", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

    setCarregando(false);

    if (!res.ok) {
      const json = await res.json();
      setErro(json.erro ?? "Erro ao processar. Tente novamente.");
      return;
    }

    const json = await res.json();

    if (metodo === "pix") {
      setPix({
        pedido_id: json.pedido_id,
        qr_code: json.qr_code,
        qr_code_base64: json.qr_code_base64,
      });
      setEtapa("pix-qr");
      verificarPagamento(json.pedido_id);
    } else {
      setBoletoData({
        pedido_id: json.pedido_id,
        barcode: json.barcode,
        pdf_url: json.pdf_url,
      });
      setEtapa("boleto-codigo");
    }
  }

  // Monta o MP Card Brick quando o usuário vai para "cartao-brick"
  useEffect(() => {
    if (etapa !== "cartao-brick" || !mpPublicKey) return;

    let cancelled = false;
    let attempts = 0;

    const tryMount = () => {
      if (cancelled) return;
      attempts++;
      const MercadoPago = (window as any).MercadoPago;
      if (!MercadoPago) {
        if (attempts < 40) setTimeout(tryMount, 250);
        return;
      }

      const mp = new MercadoPago(mpPublicKey, { locale: "pt-BR" });
      mp.bricks()
        .create("cardPayment", "mp-card-brick", {
          initialization: {
            amount: produto.preco,
            payer: {
              email: form.email,
              identification: {
                type: "CPF",
                number: form.cpf.replace(/\D/g, ""),
              },
            },
          },
          customization: {
            paymentMethods: { maxInstallments: 12 },
            visual: { hideFormTitle: true, style: { theme: "flat" } },
          },
          callbacks: {
            onReady: () => {},
            onSubmit: async (formData: any) => {
              setCarregando(true);
              setErro("");

              const res = await fetch("/api/checkout", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  nome: form.nome,
                  email: form.email,
                  cpf: form.cpf.replace(/\D/g, ""),
                  produto_id: produto.id,
                  metodo: "cartao",
                  token: formData.token,
                  payment_method_id: formData.payment_method_id,
                  installments: formData.installments,
                  issuer_id: formData.issuer_id,
                }),
              });

              setCarregando(false);

              const json = await res.json();

              if (!res.ok) {
                setErro(json.erro ?? "Pagamento recusado. Verifique os dados e tente novamente.");
                return;
              }

              if (json.status === "approved") {
                setEtapa("sucesso");
              } else {
                setErro("Pagamento não aprovado. Verifique os dados do cartão e tente novamente.");
              }
            },
            onError: (error: any) => {
              console.error("MP Brick error:", error);
            },
          },
        })
        .then((brick: any) => {
          if (!cancelled) brickRef.current = brick;
        });
    };

    tryMount();

    return () => {
      cancelled = true;
      brickRef.current?.unmount?.();
      brickRef.current = null;
    };
  }, [etapa]);

  async function verificarPagamento(pedido_id: string) {
    setVerificando(true);
    let tentativas = 0;
    const max = 60;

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
      } catch {}
      if (tentativas >= max) {
        clearInterval(intervalo);
        setVerificando(false);
      }
    }, 5000);
  }

  // ── Telas de resultado ────────────────────────────────────────────────────

  if (etapa === "sucesso") {
    return (
      <div className="bg-white rounded-xl p-7 border border-[#1A1A18]/10 text-center">
        <div className="text-4xl mb-4">🎉</div>
        <h2 className="font-display text-2xl text-[#1A1A18] mb-2">Pagamento confirmado!</h2>
        <p className="text-[#1A1A18]/60 text-sm mb-6">
          Enviamos o link de acesso para <strong>{form.email}</strong>.<br />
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

  if (etapa === "pix-qr" && pix) {
    return (
      <div className="bg-white rounded-xl p-7 border border-[#1A1A18]/10">
        <h2 className="font-display text-2xl text-[#1A1A18] mb-1">Pague via Pix</h2>
        <p className="text-[#1A1A18]/50 text-sm mb-5">
          Escaneie o QR Code ou copie o código. O acesso é liberado em segundos após o pagamento.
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
            <p className="text-sm text-[#1A1A18]/60">Verifique seu e-mail após pagar.</p>
          )}
        </div>

        <p className="text-xs text-[#1A1A18]/30 mt-4 text-center">
          Valor: {formatarPreco(produto.preco)}
        </p>
      </div>
    );
  }

  if (etapa === "boleto-codigo" && boletoData) {
    return (
      <div className="bg-white rounded-xl p-7 border border-[#1A1A18]/10">
        <h2 className="font-display text-2xl text-[#1A1A18] mb-1">Boleto gerado</h2>
        <p className="text-[#1A1A18]/50 text-sm mb-5">
          O boleto vence em 3 dias úteis. O acesso é liberado após a compensação bancária.
        </p>

        <p className="text-xs text-[#1A1A18]/40 mb-1">Código de barras</p>
        <div className="flex gap-2 mb-5">
          <input
            readOnly
            value={boletoData.barcode}
            className="flex-1 text-xs border border-[#1A1A18]/20 rounded px-3 py-2 bg-[#F2EDE8] text-[#1A1A18] font-mono truncate"
          />
          <button
            onClick={() => navigator.clipboard.writeText(boletoData.barcode)}
            className="shrink-0 bg-[#1A1A18] text-[#F2EDE8] px-3 py-2 rounded text-xs hover:bg-[#333] transition-colors"
          >
            Copiar
          </button>
        </div>

        {boletoData.pdf_url && (
          <a
            href={boletoData.pdf_url}
            target="_blank"
            rel="noopener noreferrer"
            className="block w-full text-center bg-[#B85C38] text-[#F2EDE8] py-3 rounded-lg font-medium hover:bg-[#9A4A2A] transition-colors"
          >
            Abrir boleto PDF
          </a>
        )}

        <p className="text-xs text-[#1A1A18]/30 mt-4 text-center">
          Valor: {formatarPreco(produto.preco)}
        </p>
      </div>
    );
  }

  if (etapa === "cartao-brick") {
    return (
      <div className="bg-white rounded-xl p-7 border border-[#1A1A18]/10">
        <button
          onClick={() => { setEtapa("formulario"); setErro(""); }}
          className="text-xs text-[#1A1A18]/40 hover:text-[#B85C38] mb-4 flex items-center gap-1 transition-colors"
        >
          ← Voltar
        </button>
        <h2 className="font-display text-2xl text-[#1A1A18] mb-1">Dados do cartão</h2>
        <p className="text-[#1A1A18]/50 text-sm mb-5">
          {formatarPreco(produto.preco)} · Pagamento seguro via MercadoPago
        </p>

        {erro && <p className="text-red-600 text-sm mb-4">{erro}</p>}

        {carregando && (
          <div className="flex items-center gap-2 text-sm text-[#1A1A18]/50 mb-4">
            <div className="w-4 h-4 border-2 border-[#B85C38] border-t-transparent rounded-full animate-spin shrink-0" />
            Processando pagamento…
          </div>
        )}

        <div id="mp-card-brick" />

        {!mpPublicKey && (
          <p className="text-xs text-red-500 mt-4">
            Chave pública do MercadoPago não configurada (NEXT_PUBLIC_MP_PUBLIC_KEY).
          </p>
        )}
      </div>
    );
  }

  // ── Formulário principal ──────────────────────────────────────────────────

  return (
    <div className="bg-white rounded-xl p-7 border border-[#1A1A18]/10">
      <h2 className="font-display text-2xl text-[#1A1A18] mb-4">Finalizar compra</h2>

      {/* Tabs de método */}
      <div className="flex gap-1 mb-6 bg-[#F2EDE8] rounded-lg p-1">
        {(["pix", "cartao", "boleto"] as Metodo[]).map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => { setMetodo(m); setErro(""); }}
            className={`flex-1 py-2 rounded-md text-sm font-medium transition-colors ${
              metodo === m
                ? "bg-white text-[#1A1A18] shadow-sm"
                : "text-[#1A1A18]/50 hover:text-[#1A1A18]"
            }`}
          >
            {m === "pix" ? "Pix" : m === "cartao" ? "Cartão" : "Boleto"}
          </button>
        ))}
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <div>
          <label className="block text-xs font-medium text-[#1A1A18]/60 mb-1 uppercase tracking-wide">
            Nome completo
          </label>
          <input
            type="text"
            required
            value={form.nome}
            onChange={(e) => setF("nome", e.target.value)}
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
            onChange={(e) => setF("email", e.target.value)}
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
            onChange={(e) => setF("cpf", formatarCPF(e.target.value))}
            placeholder="000.000.000-00"
            maxLength={14}
            className="w-full border border-[#1A1A18]/20 rounded px-4 py-3 text-[#1A1A18] focus:outline-none focus:border-[#B85C38] transition-colors"
          />
        </div>

        {/* Endereço para boleto */}
        {metodo === "boleto" && (
          <div className="flex flex-col gap-3 p-4 bg-[#F2EDE8] rounded-lg">
            <p className="text-xs font-medium text-[#1A1A18]/60 uppercase tracking-wide">
              Endereço para o boleto
            </p>
            <div className="flex gap-2">
              <input
                type="text"
                required
                inputMode="numeric"
                placeholder="CEP"
                maxLength={9}
                value={endereco.cep}
                onChange={(e) => {
                  const v = e.target.value.replace(/\D/g, "").slice(0, 8);
                  const fmt = v.length > 5 ? `${v.slice(0, 5)}-${v.slice(5)}` : v;
                  setEndereco((end) => ({ ...end, cep: fmt }));
                  if (v.length === 8) buscarCep(v);
                }}
                className="flex-1 border border-[#1A1A18]/20 rounded px-3 py-2.5 text-sm text-[#1A1A18] bg-white focus:outline-none focus:border-[#B85C38] transition-colors"
              />
              <input
                type="text"
                required
                placeholder="Número"
                value={endereco.numero}
                onChange={(e) => setEndereco((end) => ({ ...end, numero: e.target.value }))}
                className="w-24 border border-[#1A1A18]/20 rounded px-3 py-2.5 text-sm text-[#1A1A18] bg-white focus:outline-none focus:border-[#B85C38] transition-colors"
              />
            </div>
            {endereco.rua && (
              <p className="text-xs text-[#1A1A18]/50">
                {endereco.rua} — {endereco.bairro} · {endereco.cidade}/{endereco.uf}
              </p>
            )}
          </div>
        )}

        {/* Info de método */}
        {metodo === "pix" && (
          <div className="text-xs text-[#1A1A18]/40 bg-[#F2EDE8] rounded-lg px-4 py-3">
            QR Code gerado na hora · aprovação em segundos
          </div>
        )}
        {metodo === "cartao" && (
          <div className="text-xs text-[#1A1A18]/40 bg-[#F2EDE8] rounded-lg px-4 py-3">
            Pagamento seguro via MercadoPago · até 12x
          </div>
        )}
        {metodo === "boleto" && (
          <div className="text-xs text-[#1A1A18]/40 bg-[#F2EDE8] rounded-lg px-4 py-3">
            Vence em 3 dias úteis · acesso liberado após compensação
          </div>
        )}

        <div className="flex items-start gap-2 pt-1">
          <input
            type="checkbox"
            id="lgpd"
            checked={form.lgpd}
            onChange={(e) => setF("lgpd", e.target.checked)}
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
          {carregando
            ? "Processando…"
            : metodo === "pix"
            ? `Pagar ${formatarPreco(produto.preco)} via Pix`
            : metodo === "cartao"
            ? "Ir para dados do cartão →"
            : `Gerar Boleto de ${formatarPreco(produto.preco)}`}
        </button>
      </form>

      <div className="mt-5 flex items-center justify-center gap-2 text-xs text-[#1A1A18]/30">
        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
          />
        </svg>
        Compra segura · MercadoPago
      </div>
    </div>
  );
}
