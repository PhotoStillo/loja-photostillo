import type { Metadata } from "next";
import Link from "next/link";
import LogoutButton from "./LogoutButton";

export const metadata: Metadata = {
  title: "Admin — Loja Photo Stillo",
};

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-[#121110] text-[#F5F1E8]">
      <header className="border-b border-[#C9922E]/30 bg-[#0C0B0A]">
        <div className="mx-auto max-w-6xl px-4 py-3 flex items-center justify-between">
          <Link href="/admin" className="font-display text-lg tracking-wide text-[#F2CE84]">
            Photo Stillo · Admin
          </Link>
          <nav className="flex gap-6 text-sm">
            <Link href="/admin" className="text-[#F5F1E8]/80 hover:text-[#F2CE84] transition-colors">
              Dashboard
            </Link>
            <Link href="/admin/vendas" className="text-[#F5F1E8]/80 hover:text-[#F2CE84] transition-colors">
              Vendas
            </Link>
            <Link href="/admin/produtos" className="text-[#F5F1E8]/80 hover:text-[#F2CE84] transition-colors">
              Produtos
            </Link>
            <Link href="/admin/pedidos" className="text-[#F5F1E8]/80 hover:text-[#F2CE84] transition-colors">
              Pedidos
            </Link>
            <LogoutButton />
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-8">{children}</main>
    </div>
  );
}
