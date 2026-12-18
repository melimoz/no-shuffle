import "server-only";
import { sql } from "./db";
import { normalizeEmail, type Subscriber } from "./subscriber-types";

type Row = { email: string; created_at: Date | string };

function stamp(value: Date | string) {
  if (value instanceof Date) return value.toISOString();
  return String(value);
}

export async function listSubscribers(): Promise<Subscriber[]> {
  const rows = await sql<Row>("select email, created_at from subscribers order by created_at desc, email asc");
  return rows.map((row) => ({ email: row.email, createdAt: stamp(row.created_at) }));
}

export async function addSubscriber(value: string): Promise<"saved" | "already" | "full"> {
  const email = normalizeEmail(value);
  if (!email) return "full";
  const existing = await sql<{ email: string }>("select email from subscribers where email = $1", [email]);
  if (existing.length) return "already";
  const count = await sql<{ n: string }>("select count(*)::text as n from subscribers");
  if (Number(count[0]?.n ?? 0) >= 5000) return "full";
  const rows = await sql<{ email: string }>(
    "insert into subscribers (email) values ($1) on conflict (email) do nothing returning email",
    [email],
  );
  return rows.length ? "saved" : "already";
}

export async function removeSubscriber(value: string) {
  const email = normalizeEmail(value);
  if (!email) return false;
  const rows = await sql<{ email: string }>("delete from subscribers where email = $1 returning email", [email]);
  return rows.length > 0;
}
