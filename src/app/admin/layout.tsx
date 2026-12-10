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
    <div className="min-h-screen bg-[#F2EDE8]">
      <header className="border-b border-[#1A1A18]/10 bg-[#1A1A18] text-[#F2EDE8]">
        <div className="mx-auto max-w-6xl px-4 py-3 flex items-center justify-between">
          <Link href="/admin" className="font-display text-lg tracking-wide">
            Photo Stillo · Admin
          </Link>
          <nav className="flex gap-6 text-sm">
            <Link href="/admin/produtos" className="hover:text-[#B85C38] transition-colors">
              Produtos
            </Link>
            <Link href="/admin/pedidos" className="hover:text-[#B85C38] transition-colors">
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
