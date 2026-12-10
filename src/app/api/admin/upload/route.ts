import { NextRequest, NextResponse } from "next/server";
import { connection } from "next/server";
import { createServiceClient } from "@/lib/supabase/server";

export async function POST(request: NextRequest) {
  await connection();
  const { bucket, path } = await request.json();

  if (!["produtos", "capas"].includes(bucket)) {
    return NextResponse.json({ erro: "Bucket inválido" }, { status: 400 });
  }

  const supabase = createServiceClient();
  const { data, error } = await supabase.storage
    .from(bucket)
    .createSignedUploadUrl(path);

  if (error) return NextResponse.json({ erro: error.message }, { status: 500 });
  return NextResponse.json(data);
}
