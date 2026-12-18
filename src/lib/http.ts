import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { isVoterId, readCookie, VOTER_COOKIE } from "./voter";

export function newVoterId() {
  return randomBytes(16).toString("hex");
}

export function hashVoter(id: string) {
  return createHash("sha256").update(id).digest("hex");
}

const buckets = globalThis as unknown as { voteBuckets?: Map<string, number[]> };

export function rejectCrossSite(request: Request) {
  const site = request.headers.get("sec-fetch-site");
  if (site === "same-origin" || site === "none") return null;
  if (site) {
    return Response.json({ error: "That vote came from outside the zine." }, { status: 403 });
  }
  const origin = request.headers.get("origin");
  if (!origin || origin === "null") {
    return Response.json({ error: "That vote came from outside the zine." }, { status: 403 });
  }
  return null;
}

export function rateLimited(key: string, max: number) {
  const now = Date.now();
  const map = (buckets.voteBuckets ??= new Map<string, number[]>());
  if (map.size > 2000) map.clear();
  const recent = (map.get(key) ?? []).filter((stamp) => now - stamp < 60_000);
  if (recent.length >= max) {
    map.set(key, recent);
    return true;
  }
  recent.push(now);
  map.set(key, recent);
  return false;
}

export function clientKey(request: Request) {
  const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
  return forwarded.slice(0, 80);
}

export function clientAddress(request: Request) {
  const parts = request.headers.get("x-forwarded-for")?.split(",").map((part) => part.trim()).filter(Boolean) ?? [];
  return (parts.at(-1) || "local").slice(0, 80);
}

export function voterFrom(request: Request) {
  const existing = readCookie(request.headers.get("cookie"), VOTER_COOKIE);
  if (isVoterId(existing)) return { id: existing, fresh: false };
  return { id: newVoterId(), fresh: true };
}

export function voterSetCookie(id: string, request: Request) {
  const forwarded = request.headers.get("x-forwarded-proto")?.split(",")[0]?.trim();
  const secure = forwarded === "https" || new URL(request.url).protocol === "https:";
  const parts = [`${VOTER_COOKIE}=${id}`, "Path=/", "HttpOnly", "SameSite=Lax", "Max-Age=31536000"];
  if (secure) parts.push("Secure");
  return parts.join("; ");
}
