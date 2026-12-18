import { NextResponse } from "next/server";
import { clientKey, rateLimited, rejectCrossSite } from "@/lib/http";
import { normalizeEmail } from "@/lib/subscriber-types";
import { listSubscribers, removeSubscriber } from "@/lib/subscribers";
import { readStudioCookie, sessionValid, studioPassword } from "@/lib/studio-auth";

export const dynamic = "force-dynamic";

async function gate(request: Request) {
  if (!studioPassword()) {
    return NextResponse.json({ error: "Set STUDIO_PASSWORD in App Secrets before editing." }, { status: 503 });
  }
  if (rejectCrossSite(request)) {
    return NextResponse.json({ error: "Cross-site request refused." }, { status: 403 });
  }
  const ok = await sessionValid(readStudioCookie(request.headers.get("cookie")));
  if (!ok) return NextResponse.json({ error: "Sign in again." }, { status: 401 });
  if (rateLimited(`studio-subscribers:${clientKey(request)}`, 40)) {
    return NextResponse.json({ error: "Too many tries. Give it a minute." }, { status: 429 });
  }
  return null;
}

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
  try {
    return JSON.parse(new TextDecoder().decode(Buffer.concat(parts))) as unknown;
  } catch {
    return null;
  }
}

export async function DELETE(request: Request) {
  const denied = await gate(request);
  if (denied) return denied;
  const payload = (await readJson(request)) as { email?: unknown } | null;
  const email = normalizeEmail(payload?.email);
  if (!email) return NextResponse.json({ error: "That address isn’t on the list." }, { status: 400 });
  await removeSubscriber(email);
  return NextResponse.json({ subscribers: await listSubscribers() });
}
