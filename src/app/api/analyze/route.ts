import { NextResponse } from "next/server";
import { analyzeMessage } from "@/lib/engine/pipeline";
import { checkRateLimit, clientKeyFromHeaders } from "@/lib/server/rate-limit";
import type { ApiError, StreamEvent } from "@/lib/types";
import { AnalyzeRequestSchema } from "@/lib/validation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

export async function POST(request: Request): Promise<Response> {
  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json<ApiError>({ error: "Request body must be valid JSON." }, { status: 400 });
  }

  const parsed = AnalyzeRequestSchema.safeParse(rawBody);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0];
    return NextResponse.json<ApiError>(
      { error: firstIssue?.message ?? "Please check the message and try again.", details: firstIssue?.path.join(".") },
      { status: 400 },
    );
  }

  const rate = checkRateLimit(clientKeyFromHeaders(request.headers));
  if (!rate.allowed) {
    return NextResponse.json<ApiError>(
      { error: `Too many checks in a short time. Please try again in ${rate.retryAfterSeconds} seconds.` },
      { status: 429, headers: { "Retry-After": String(rate.retryAfterSeconds) } },
    );
  }

  const { stream, ...input } = parsed.data;

  if (stream) {
    const encoder = new TextEncoder();
    const body = new ReadableStream<Uint8Array>({
      start(controller) {
        let closed = false;
        const send = (event: StreamEvent) => {
          if (closed) return;
          try {
            controller.enqueue(encoder.encode(`${JSON.stringify(event)}\n`));
          } catch {
            closed = true;
          }
        };

        analyzeMessage(input, { onEvent: send })
          .then(() => {
            if (!closed) {
              closed = true;
              controller.close();
            }
          })
          .catch((error: unknown) => {
            console.error("[analyze] pipeline error:", error instanceof Error ? error.message : "unknown");
            send({
              type: "error",
              message: "Something went wrong while analyzing this message. Please try again in a moment.",
            });
            if (!closed) {
              closed = true;
              controller.close();
            }
          });
      },
    });

    return new Response(body, {
      status: 200,
      headers: {
        "Content-Type": "application/x-ndjson; charset=utf-8",
        "Cache-Control": "no-cache, no-transform",
        "X-Accel-Buffering": "no",
      },
    });
  }

  try {
    const result = await analyzeMessage(input);
    return NextResponse.json(result, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("[analyze] pipeline error:", error instanceof Error ? error.message : "unknown");
    return NextResponse.json<ApiError>(
      { error: "Something went wrong while analyzing this message. Please try again in a moment." },
      { status: 500 },
    );
  }
}
