import "server-only";
import { sql } from "./db";

export const MEDIA_SLOTS = ["about-photo", "author-avatar"] as const;
export type MediaSlot = (typeof MEDIA_SLOTS)[number];
const POST_PHOTO_ID = /^post-[a-f0-9]{12}$/;

export type SiteMediaItem = {
  id: string;
  src: string;
  updatedAt: string;
  sizeBytes: number;
  slot: "post-photo" | MediaSlot;
};

export function isMediaSlot(value: string): value is MediaSlot {
  return (MEDIA_SLOTS as readonly string[]).includes(value);
}

export function isPostPhotoId(value: string) {
  return POST_PHOTO_ID.test(value);
}

export function isStoredMediaId(value: string) {
  return isMediaSlot(value) || isPostPhotoId(value);
}

function asBytes(value: unknown): Uint8Array | null {
  if (value instanceof Uint8Array) return value;
  if (typeof value === "string" && value.startsWith("\\x")) {
    const hex = value.slice(2);
    if (!hex || hex.length % 2 !== 0) return null;
    return Uint8Array.from(Buffer.from(hex, "hex"));
  }
  return null;
}

export async function saveSiteMedia(id: string, bytes: Uint8Array) {
  if (!isStoredMediaId(id)) throw new Error("Invalid media ID");
  await sql(
    `insert into site_media (id, content_type, bytes, updated_at)
     values ($1, 'image/jpeg', $2, now())
     on conflict (id) do update set content_type = 'image/jpeg', bytes = $2, updated_at = now()`,
    [id, Buffer.from(bytes)],
  );
}

export async function readSiteMedia(id: string) {
  if (!isStoredMediaId(id)) return null;
  const rows = await sql<{ content_type: string; bytes: unknown }>(
    "select content_type, bytes from site_media where id = $1",
    [id],
  );
  const row = rows[0];
  if (!row || row.content_type !== "image/jpeg") return null;
  const bytes = asBytes(row.bytes);
  if (!bytes || bytes.byteLength < 32 || bytes.byteLength > 1_200_000) return null;
  return bytes;
}

export async function listSiteMedia(): Promise<SiteMediaItem[]> {
  const rows = await sql<{ id: string; updated_at: string | Date; size_bytes: number | string }>(
    `select id, updated_at, octet_length(bytes) as size_bytes
     from site_media
     order by updated_at desc`,
  );
  return rows
    .filter((row) => isStoredMediaId(row.id))
    .map((row) => ({
      id: row.id,
      src: `/api/site-media/${row.id}`,
      updatedAt: row.updated_at instanceof Date ? row.updated_at.toISOString() : String(row.updated_at ?? ""),
      sizeBytes: Number(row.size_bytes) || 0,
      slot: isMediaSlot(row.id) ? row.id : "post-photo",
    }));
}

export async function deleteSiteMedia(id: string) {
  if (!isStoredMediaId(id)) throw new Error("Invalid media ID");
  await sql("delete from site_media where id = $1", [id]);
}
