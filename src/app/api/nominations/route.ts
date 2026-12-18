import { addNomination, listNominations } from "@/lib/submissions";
import { clientAddress, rateLimited, rejectCrossSite, voterFrom } from "@/lib/http";
import { readJson } from "@/lib/read-json";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  if (rejectCrossSite(request)) {
    return Response.json({ error: "That nomination came from outside the zine." }, { status: 403 });
  }
  const voter = voterFrom(request);
  if (rateLimited(`nominate:${clientAddress(request)}`, 5)) {
    return Response.json({ error: "Too many nominations from here. Try again in a minute." }, { status: 429 });
  }
  const payload = (await readJson(request, 2000)) as {
    playlist?: unknown;
    artist?: unknown;
    title?: unknown;
    spotifyUrl?: unknown;
    name?: unknown;
    note?: unknown;
    company?: unknown;
  } | null;
  if (!payload) return Response.json({ error: "That note is too long or unreadable." }, { status: 413 });
  if (typeof payload.company === "string" && payload.company.trim()) {
    return Response.json({ ok: true, nominations: await listNominations(voter.id) });
  }
  const saved = await addNomination({ ...payload, voterId: voter.id });
  if ("error" in saved) return Response.json({ error: saved.error }, { status: saved.status });
  return Response.json({ ok: true, nominations: saved.nominations });
}
