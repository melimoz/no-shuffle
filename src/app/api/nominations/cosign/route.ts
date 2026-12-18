import { addCosign } from "@/lib/submissions";
import { clientAddress, hashVoter, rateLimited, rejectCrossSite, voterFrom, voterSetCookie } from "@/lib/http";
import { readJson } from "@/lib/read-json";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  if (rejectCrossSite(request)) {
    return Response.json({ error: "That cosign came from outside the zine." }, { status: 403 });
  }
  const voter = voterFrom(request);
  if (
    rateLimited(`cosign:${clientAddress(request)}`, 20) ||
    rateLimited(`cosign-voter:${hashVoter(voter.id)}`, 12)
  ) {
    return Response.json({ error: "Too many cosigns from here. Try again in a minute." }, { status: 429 });
  }
  const payload = (await readJson(request, 400)) as { id?: unknown; company?: unknown } | null;
  if (!payload) return Response.json({ error: "That cosign is too long or unreadable." }, { status: 413 });
  if (typeof payload.company === "string" && payload.company.trim()) {
    return Response.json({ ok: true });
  }
  const id = typeof payload.id === "string" ? payload.id : "";
  const saved = await addCosign(id, voter.id);
  if ("error" in saved) return Response.json({ error: saved.error }, { status: saved.status });
  const headers = new Headers({ "content-type": "application/json", "cache-control": "private, no-store" });
  if (voter.fresh) headers.append("set-cookie", voterSetCookie(voter.id, request));
  return new Response(JSON.stringify({ ok: true, nominations: saved.nominations }), { headers });
}
