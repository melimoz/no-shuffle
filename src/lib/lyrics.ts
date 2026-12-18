import "server-only";
import { randomBytes } from "node:crypto";
import { sql } from "./db";
import type { Lyric, LyricInput } from "./lyric-types";

type LyricRow = {
  id: string;
  lyric: string;
  artist: string;
  song: string;
  year: string;
  listen_url: string;
  pinned: boolean | string;
  active: boolean | string;
  created_at: Date | string;
  updated_at: Date | string;
};

function flag(value: boolean | string) {
  return value === true || value === "t" || value === "true";
}

function stamp(value: Date | string) {
  if (value instanceof Date) return value.toISOString();
  return String(value);
}

function fromRow(row: LyricRow): Lyric {
  return {
    id: row.id,
    lyric: row.lyric,
    artist: row.artist,
    song: row.song,
    year: row.year,
    listenUrl: row.listen_url,
    pinned: flag(row.pinned),
    active: flag(row.active),
    createdAt: stamp(row.created_at),
    updatedAt: stamp(row.updated_at),
  };
}

const COLUMNS = "id, lyric, artist, song, year, listen_url, pinned, active, created_at, updated_at";

export async function listLyrics() {
  const rows = await sql<LyricRow>(`select ${COLUMNS} from lyrics order by created_at asc, id asc`);
  return rows.map(fromRow);
}

async function unpinOthers(id: string) {
  await sql("update lyrics set pinned = false, updated_at = now() where pinned = true and id <> $1", [id]);
}

export async function createLyric(input: LyricInput) {
  const count = await sql<{ n: string }>("select count(*)::text as n from lyrics");
  if (Number(count[0]?.n ?? 0) >= 200) {
    throw new Error("The lyric bank is full.");
  }
  const id = `lyr_${randomBytes(9).toString("base64url")}`;
  if (input.pinned) await unpinOthers(id);
  const rows = await sql<LyricRow>(
    `insert into lyrics (id, lyric, artist, song, year, listen_url, pinned, active)
     values ($1, $2, $3, $4, $5, $6, $7, $8)
     returning ${COLUMNS}`,
    [id, input.lyric, input.artist, input.song, input.year, input.listenUrl, input.pinned, input.active],
  );
  return fromRow(rows[0]);
}

export async function updateLyric(id: string, input: LyricInput) {
  if (input.pinned) await unpinOthers(id);
  const rows = await sql<LyricRow>(
    `update lyrics
     set lyric = $2, artist = $3, song = $4, year = $5, listen_url = $6, pinned = $7, active = $8, updated_at = now()
     where id = $1
     returning ${COLUMNS}`,
    [id, input.lyric, input.artist, input.song, input.year, input.listenUrl, input.pinned, input.active],
  );
  return rows[0] ? fromRow(rows[0]) : null;
}

export async function deleteLyric(id: string) {
  const rows = await sql<{ id: string }>("delete from lyrics where id = $1 returning id", [id]);
  return Boolean(rows[0]);
}
