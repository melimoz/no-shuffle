import { clientKey, rateLimited, rejectCrossSite, voterFrom, voterSetCookie } from "@/lib/http";
import { castVote, hashVoter } from "@/lib/polls";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const blocked = rejectCrossSite(request);
  if (blocked) return blocked;

  const voter = voterFrom(request);
  if (rateLimited(`ip:${clientKey(request)}`, 40) || rateLimited(`voter:${hashVoter(voter.id)}`, 20)) {
    return Response.json({ error: "Easy. The xerox needs a second." }, { status: 429 });
  }

  const raw = await request.text();
  if (raw.length > 2000) {
    return Response.json({ error: "That ballot is too long." }, { status: 413 });
  }
  let body: unknown;
  try {
    body = JSON.parse(raw);
  } catch {
    return Response.json({ error: "That ballot is unreadable." }, { status: 400 });
  }
  const pollId = typeof body === "object" && body && "pollId" in body ? body.pollId : null;
  const optionId = typeof body === "object" && body && "optionId" in body ? body.optionId : null;
  if (typeof pollId !== "string" || typeof optionId !== "string") {
    return Response.json({ error: "Pick a poll and a side." }, { status: 400 });
  }

  const polls = await castVote(voter.id, pollId, optionId);
  if (!polls) return Response.json({ error: "That option isn't on the ballot." }, { status: 400 });

  const headers = new Headers({
    "content-type": "application/json",
    "cache-control": "private, no-store",
  });
  if (voter.fresh) headers.append("set-cookie", voterSetCookie(voter.id, request));
  return new Response(JSON.stringify({ polls }), { headers });
}
