import { NextResponse } from "next/server";
import { rejectCrossSite } from "@/lib/http";
import { studioCookie } from "@/lib/studio-auth";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  if (rejectCrossSite(request)) {
    return NextResponse.json({ error: "Cross-site request refused." }, { status: 403 });
  }
  const response = NextResponse.json({ ok: true });
  response.headers.set("set-cookie", studioCookie("", request, 0));
  response.headers.set("cache-control", "no-store");
  return response;
}
