import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  let body: { message?: unknown };

  try {
    body = (await request.json()) as { message?: unknown };
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid JSON payload" },
      { status: 400 }
    );
  }

  const message =
    typeof body.message === "string" && body.message.trim().length > 0
      ? body.message.trim().slice(0, 500)
      : "ping";

  return NextResponse.json(
    {
      ok: true,
      echo: message,
      requestId: crypto.randomUUID(),
      receivedAt: new Date().toISOString(),
      region: process.env.VERCEL_REGION ?? "local",
    },
    {
      headers: {
        "Cache-Control": "no-store",
      },
    }
  );
}
