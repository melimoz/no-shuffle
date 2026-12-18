import { pollViews } from "@/lib/polls";
import { voterFrom, voterSetCookie } from "@/lib/http";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const voter = voterFrom(request);
  const polls = await pollViews(voter.id);
  const headers = new Headers({
    "content-type": "application/json",
    "cache-control": "private, no-store",
  });
  if (voter.fresh) headers.append("set-cookie", voterSetCookie(voter.id, request));
  return new Response(JSON.stringify({ polls }), { headers });
}
