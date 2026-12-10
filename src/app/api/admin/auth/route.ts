import { NextRequest, NextResponse } from "next/server";
import { connection } from "next/server";
import { createHmac } from "crypto";

function gerarToken(senha: string): string {
  return createHmac("sha256", senha).update("loja-admin-v1").digest("hex");
}

export async function POST(request: NextRequest) {
  await connection();
  const { senha } = await request.json();
  const senhaCerta = process.env.ADMIN_PASSWORD;

  if (!senhaCerta || !senha || senha !== senhaCerta) {
    return NextResponse.json({ erro: "Senha incorreta" }, { status: 401 });
  }

  const token = gerarToken(senhaCerta);
  const response = NextResponse.json({ ok: true });

  response.cookies.set("admin-token", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 60 * 60 * 24 * 7, // 7 dias
    path: "/",
  });

  return response;
}

export async function DELETE(request: NextRequest) {
  await connection();
  const response = NextResponse.json({ ok: true });
  response.cookies.delete("admin-token");
  return response;
}
