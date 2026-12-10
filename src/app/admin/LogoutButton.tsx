"use client";

export default function LogoutButton() {
  async function sair() {
    await fetch("/api/admin/auth", { method: "DELETE" });
    window.location.href = "/admin/login";
  }

  return (
    <button
      onClick={sair}
      className="hover:text-[#B85C38] transition-colors cursor-pointer"
    >
      Sair
    </button>
  );
}
