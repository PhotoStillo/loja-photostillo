"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";

export default function LoginForm() {
  const [senha, setSenha] = useState("");
  const [erro, setErro] = useState("");
  const [carregando, setCarregando] = useState(false);
  const router = useRouter();
  const searchParams = useSearchParams();
  const next = searchParams.get("next") ?? "/admin";

  async function entrar(e: React.FormEvent) {
    e.preventDefault();
    setErro("");
    setCarregando(true);

    const res = await fetch("/api/admin/auth", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ senha }),
    });

    setCarregando(false);

    if (res.ok) {
      router.push(next);
      router.refresh();
    } else {
      setErro("Senha incorreta.");
    }
  }

  return (
    <form onSubmit={entrar} className="flex flex-col gap-4">
      <input
        type="password"
        value={senha}
        onChange={(e) => setSenha(e.target.value)}
        placeholder="Senha"
        required
        autoFocus
        className="w-full border border-[#1A1A18]/20 rounded px-4 py-3 text-[#1A1A18] bg-white placeholder-[#1A1A18]/30 focus:outline-none focus:border-[#B85C38]"
      />

      {erro && <p className="text-red-600 text-sm">{erro}</p>}

      <button
        type="submit"
        disabled={carregando}
        className="w-full bg-[#B85C38] text-[#F2EDE8] py-3 rounded font-medium hover:bg-[#9A4A2A] transition-colors disabled:opacity-50"
      >
        {carregando ? "Entrando…" : "Entrar"}
      </button>
    </form>
  );
}
