import "server-only";
import { createHash, createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { sql } from "./db";

export const STUDIO_COOKIE = "ns_studio";
const WEEK = 60 * 60 * 24 * 7;

export function studioPassword() {
  return process.env.STUDIO_PASSWORD?.trim() ?? "";
}

export function passwordMatches(input: string, secret: string) {
  const left = createHash("sha256").update(input).digest();
  const right = createHash("sha256").update(secret).digest();
  return timingSafeEqual(left, right);
}

async function sessionKey() {
  const existing = await sql<{ value: string }>("select value from studio_meta where name = $1", ["session_key"]);
  if (existing[0]?.value) return existing[0].value;
  const value = randomBytes(32).toString("base64url");
  await sql(
    "insert into studio_meta (name, value) values ($1, $2) on conflict (name) do nothing",
    ["session_key", value],
  );
  const again = await sql<{ value: string }>("select value from studio_meta where name = $1", ["session_key"]);
  return again[0]?.value ?? value;
}

function passwordVersion(secret: string) {
  return createHash("sha256").update(`ns-studio-password:${secret}`).digest("base64url");
}

function sameText(left: string, right: string) {
  const a = Buffer.from(left);
  const b = Buffer.from(right);
  return a.length === b.length && timingSafeEqual(a, b);
}

export async function signSession() {
  const secret = studioPassword();
  const key = await sessionKey();
  const payload = Buffer.from(
    JSON.stringify({ exp: Date.now() + WEEK * 1000, v: passwordVersion(secret) }),
  ).toString("base64url");
  const sig = createHmac("sha256", key).update(payload).digest("base64url");
  return `${payload}.${sig}`;
}

export async function sessionValid(token: string | undefined) {
  const secret = studioPassword();
  if (!token || !secret) return false;
  const [payload, sig] = token.split(".");
  if (!payload || !sig) return false;
  const key = await sessionKey();
  const expected = createHmac("sha256", key).update(payload).digest("base64url");
  const left = Buffer.from(sig);
  const right = Buffer.from(expected);
  if (left.length !== right.length || !timingSafeEqual(left, right)) return false;
  try {
    const body = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as { exp?: number; v?: unknown };
    return (
      typeof body.exp === "number" &&
      body.exp > Date.now() &&
      typeof body.v === "string" &&
      sameText(body.v, passwordVersion(secret))
    );
  } catch {
    return false;
  }
}

export function studioCookie(token: string, request: Request, maxAge = WEEK) {
  const forwarded = request.headers.get("x-forwarded-proto")?.split(",")[0]?.trim();
  const secure = forwarded === "https" || new URL(request.url).protocol === "https:";
  const parts = [`${STUDIO_COOKIE}=${token}`, "Path=/", "HttpOnly", "SameSite=Lax", `Max-Age=${maxAge}`];
  if (secure) parts.push("Secure");
  return parts.join("; ");
}

export function readStudioCookie(header: string | null) {
  if (!header) return "";
  for (const part of header.split(";")) {
    const [name, ...rest] = part.trim().split("=");
    if (name === STUDIO_COOKIE) return rest.join("=");
  }
  return "";
}
