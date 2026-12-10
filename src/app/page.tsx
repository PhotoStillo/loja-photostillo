import { redirect } from "next/navigation";

// A home da loja redireciona para o admin.
// Os links de produto chegam direto em /p/[slug].
export default function Home() {
  redirect("/admin");
}
