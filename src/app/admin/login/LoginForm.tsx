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
        className="w-full border border-white/10 rounded px-4 py-3 text-[#F5F1E8] bg-[#262320] placeholder-[#A79E8E]/50 focus:outline-none focus:border-[#C9922E]"
      />

      {erro && <p className="text-red-400 text-sm">{erro}</p>}

      <button
        type="submit"
        disabled={carregando}
        className="w-full bg-[#C9922E] text-[#171310] py-3 rounded font-semibold hover:bg-[#F2CE84] transition-colors disabled:opacity-50"
      >
        {carregando ? "Entrando…" : "Entrar"}
      </button>
    </form>
  );
}
