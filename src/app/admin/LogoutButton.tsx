"use client";

export default function LogoutButton() {
  async function sair() {
    await fetch("/api/admin/auth", { method: "DELETE" });
    window.location.href = "/admin/login";
  }

  return (
    <button
      onClick={sair}
      className="text-[#F5F1E8]/80 hover:text-[#F2CE84] transition-colors cursor-pointer"
    >
      Sair
    </button>
  );
}
