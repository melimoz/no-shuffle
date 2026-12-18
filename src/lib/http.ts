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

export function rateLimited(key: string, max: number, windowMs = 60_000) {
  const now = Date.now();
  const map = (buckets.voteBuckets ??= new Map<string, number[]>());
  if (map.size > 2000) {
    for (const [name, stamps] of map) {
      const fresh = stamps.filter((stamp) => now - stamp < windowMs);
      if (!fresh.length && !name.startsWith("global:")) map.delete(name);
      else if (fresh.length !== stamps.length) map.set(name, fresh);
    }
    if (map.size > 2000) {
      for (const name of [...map.keys()]) {
        if (map.size <= 1500) break;
        if (!name.startsWith("global:")) map.delete(name);
      }
    }
  }
  const recent = (map.get(key) ?? []).filter((stamp) => now - stamp < windowMs);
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

export function trustedAddress(request: Request) {
  const forwarded = request.headers.get("x-forwarded-for")?.split(",").map((part) => part.trim()).filter(Boolean) ?? [];
  const rightmost = forwarded.at(-1);
  if (rightmost) return rightmost.slice(0, 80);
  const real = request.headers.get("x-real-ip")?.split(",")[0]?.trim();
  return (real || "local").slice(0, 80);
}

export function clientAddress(request: Request) {
  return trustedAddress(request);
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
