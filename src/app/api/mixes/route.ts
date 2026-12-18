import { addMix } from "@/lib/submissions";
import { clientAddress, rateLimited, rejectCrossSite } from "@/lib/http";
import { readJson } from "@/lib/read-json";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  if (rejectCrossSite(request)) {
    return Response.json({ error: "That mix came from outside the zine." }, { status: 403 });
  }
  if (rateLimited(`mix:${clientAddress(request)}`, 3)) {
    return Response.json({ error: "Too many mixes from here. Try again in a minute." }, { status: 429 });
  }
  const payload = (await readJson(request, 2000)) as {
    title?: unknown;
    spotifyUrl?: unknown;
    name?: unknown;
    pitch?: unknown;
    company?: unknown;
  } | null;
  if (!payload) return Response.json({ error: "That pitch is too long or unreadable." }, { status: 413 });
  if (typeof payload.company === "string" && payload.company.trim()) {
    return Response.json({ ok: true });
  }
  const saved = await addMix(payload);
  if ("error" in saved) return Response.json({ error: saved.error }, { status: saved.status });
  return Response.json({ ok: true });
}
