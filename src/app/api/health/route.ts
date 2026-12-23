import { NextResponse } from "next/server";
import { getLlmConfig } from "@/lib/llm/config";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(): Promise<Response> {
  const config = getLlmConfig();
  return NextResponse.json(
    {
      status: "ok",
      engine: config ? "hybrid" : "local",
      provider: config?.providerLabel ?? null,
      model: config?.model ?? null,
      version: "1.0.0",
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}
