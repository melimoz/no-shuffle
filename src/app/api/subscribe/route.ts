import { NextResponse } from "next/server";
import { clientKey, rateLimited, rejectCrossSite } from "@/lib/http";
import { normalizeEmail } from "@/lib/subscriber-types";
import { addSubscriber } from "@/lib/subscribers";

export const dynamic = "force-dynamic";

async function readJson(request: Request, max = 2000) {
  const declared = Number(request.headers.get("content-length") ?? "");
  if (Number.isFinite(declared) && declared > max) return null;
  if (!request.body) return null;
  const reader = request.body.getReader();
  const parts: Uint8Array[] = [];
  let size = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > max) {
      await reader.cancel().catch(() => undefined);
      return null;
    }
    parts.push(value);
  }
  const text = new TextDecoder().decode(Buffer.concat(parts));
  try {
    return JSON.parse(text) as unknown;
  } catch {
    return null;
  }
}

export async function POST(request: Request) {
  if (rejectCrossSite(request)) {
    return NextResponse.json({ error: "That signup came from outside the zine." }, { status: 403 });
  }
  if (rateLimited(`subscribe:${clientKey(request)}`, 5)) {
    return NextResponse.json({ error: "Too many signups from here. Try again in a minute." }, { status: 429 });
  }
  const payload = (await readJson(request)) as { email?: unknown } | null;
  const email = normalizeEmail(payload?.email);
  if (!email) return NextResponse.json({ error: "That doesn’t look like an email." }, { status: 400 });
  try {
    const status = await addSubscriber(email);
    if (status === "full") return NextResponse.json({ error: "The list is full right now." }, { status: 503 });
    return NextResponse.json({ ok: true, status });
  } catch {
    return NextResponse.json({ error: "Couldn’t save that just now." }, { status: 500 });
  }
}
