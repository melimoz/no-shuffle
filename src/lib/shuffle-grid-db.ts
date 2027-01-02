import "server-only";
import { sql } from "./db";
import {
  GRID_RULES,
  STARTER_BOARD,
  type GridRuleId,
  type ShuffleGridBoard,
  type ShuffleGridRecap,
} from "./shuffle-grid";

export type StoredShuffleGrid = ShuffleGridBoard & {
  active: boolean;
  publishDate?: string;
  plays: number;
  average: number | null;
  createdAt: string;
};

type GridRow = {
  id: string;
  number: number | string;
  title: string;
  rows_json: GridRuleId[] | string;
  cols_json: GridRuleId[] | string;
  recap_json?: ShuffleGridRecap | string | null;
  active: boolean | string | number;
  publish_date?: string | Date | null;
  created_at: Date | string;
  plays?: number | string | null;
  avg_score?: number | string | null;
};

let tableReady: Promise<void> | null = null;
function ensureTable() {
  if (!tableReady) {
    tableReady = sql(
      `create table if not exists shuffle_grids (
        id text primary key,
        number int not null default 1,
        title text not null,
        rows_json jsonb not null,
        cols_json jsonb not null,
        recap_json jsonb,
        active boolean not null default false,
        publish_date text,
        created_at timestamptz not null default now()
      )`,
    )
      .then(() =>
        sql(`alter table shuffle_grids add column if not exists publish_date text`),
      )
      .then(() =>
        sql(`alter table shuffle_grids add column if not exists recap_json jsonb`),
      )
      .then(() => undefined);
  }
  return tableReady;
}

function asBool(value: unknown) {
  return value === true || value === "t" || value === "true" || value === 1 || value === "1";
}

function parsePublishDate(raw: unknown): string | undefined {
  if (typeof raw !== "string") return undefined;
  const trimmed = raw.trim().slice(0, 10);
  return /^\d{4}-\d{2}-\d{2}$/.test(trimmed) ? trimmed : undefined;
}

function parseRules(raw: GridRuleId[] | string): [GridRuleId, GridRuleId, GridRuleId] | null {
  const arr = typeof raw === "string" ? (JSON.parse(raw) as unknown) : raw;
  if (!Array.isArray(arr) || arr.length !== 3) return null;
  if (!arr.every((id) => typeof id === "string" && id in GRID_RULES)) return null;
  return [arr[0] as GridRuleId, arr[1] as GridRuleId, arr[2] as GridRuleId];
}

function parseRecap(raw: unknown): ShuffleGridRecap | undefined {
  if (!raw) return undefined;
  const parsed = typeof raw === "string" ? (JSON.parse(raw) as unknown) : raw;
  if (!parsed || typeof parsed !== "object") return undefined;
  const obj = parsed as { imageUrl?: unknown; note?: unknown };
  const imageUrl = typeof obj.imageUrl === "string" ? obj.imageUrl.trim() : "";
  if (!imageUrl) return undefined;
  const note = typeof obj.note === "string" ? obj.note.trim() : "";
  return note ? { imageUrl, note } : { imageUrl };
}

function fromRow(row: GridRow): StoredShuffleGrid | null {
  const rows = parseRules(row.rows_json);
  const cols = parseRules(row.cols_json);
  if (!rows || !cols) return null;
  const plays = Number(row.plays ?? 0);
  const average = plays > 0 && row.avg_score !== null && row.avg_score !== undefined ? Number(row.avg_score) : null;
  const publishDate =
    row.publish_date instanceof Date
      ? row.publish_date.toISOString().slice(0, 10)
      : parsePublishDate(row.publish_date);
  const recap = parseRecap(row.recap_json);

  return {
    id: row.id,
    number: Number(row.number),
    title: row.title,
    rows,
    cols,
    recap,
    active: asBool(row.active),
    publishDate,
    plays,
    average,
    createdAt: row.created_at instanceof Date ? row.created_at.toISOString() : String(row.created_at),
  };
}

/**
 * Returns ALL boards (including future-scheduled ones) for The Desk.
 */
export async function listShuffleGrids(): Promise<StoredShuffleGrid[]> {
  await ensureTable();
  const rows = await sql<GridRow>(
    `select g.id, g.number, g.title, g.rows_json, g.cols_json, g.recap_json, g.active, g.publish_date, g.created_at,
            (select count(*)::int from shuffle_grid_plays p where p.board_id = g.id) as plays,
            (select round(avg(p.score)::numeric, 1)::text from shuffle_grid_plays p where p.board_id = g.id) as avg_score
     from shuffle_grids g
     order by g.active desc, g.publish_date desc nulls last, g.number desc, g.created_at desc`,
  );
  return rows.map(fromRow).filter((item): item is StoredShuffleGrid => item !== null);
}

/**
 * Returns ONLY published boards (hides future-scheduled ones) for the live site.
 */
export async function listPublicShuffleGrids(): Promise<StoredShuffleGrid[]> {
  await ensureTable();
  const today = new Date().toISOString().slice(0, 10);
  const rows = await sql<GridRow>(
    `select g.id, g.number, g.title, g.rows_json, g.cols_json, g.recap_json, g.active, g.publish_date, g.created_at,
            (select count(*)::int from shuffle_grid_plays p where p.board_id = g.id) as plays,
            (select round(avg(p.score)::numeric, 1)::text from shuffle_grid_plays p where p.board_id = g.id) as avg_score
     from shuffle_grids g
     where g.publish_date is null or g.publish_date <= $1
     order by g.active desc, g.publish_date desc nulls last, g.number desc, g.created_at desc`,
    [today],
  );
  return rows.map(fromRow).filter((item): item is StoredShuffleGrid => item !== null);
}

export async function getActiveShuffleGrid(): Promise<ShuffleGridBoard> {
  try {
    await ensureTable();
    const today = new Date().toISOString().slice(0, 10);

    const rows = await sql<GridRow>(
      `select id, number, title, rows_json, cols_json, recap_json, active, publish_date, created_at
       from shuffle_grids
       where (active = true and (publish_date is null or publish_date <= $1))
          or (publish_date is not null and publish_date <= $1)
       order by
         case when active = true and (publish_date is null or publish_date <= $1) then 0 else 1 end asc,
         publish_date desc nulls last,
         number desc,
         created_at desc
       limit 1`,
      [today],
    );
    const active = rows[0] ? fromRow(rows[0]) : null;
    if (active) {
      return {
        id: active.id,
        number: active.number,
        title: active.title,
        rows: active.rows,
        cols: active.cols,
        recap: active.recap,
      };
    }
  } catch {
    // Fall back to starter board if DB is unavailable
  }
  return STARTER_BOARD;
}

export async function getActiveShuffleGridBestScore(): Promise<{
  boardId: string;
  boardNumber: number;
  bestScore: number | null;
}> {
  try {
    const active = await getActiveShuffleGrid();
    const rows = await sql<{ best_score: number | string | null }>(
      `select max(score)::int as best_score
       from shuffle_grid_plays
       where board_id = $1`,
      [active.id],
    );
    const raw = rows[0]?.best_score;
    const bestScore =
      raw !== null && raw !== undefined && Number.isFinite(Number(raw))
        ? Number(raw)
        : null;
    return {
      boardId: active.id,
      boardNumber: active.number,
      bestScore,
    };
  } catch {
    return {
      boardId: STARTER_BOARD.id,
      boardNumber: STARTER_BOARD.number,
      bestScore: null,
    };
  }
}

export async function saveShuffleGrid(input: {
  id?: unknown;
  number?: unknown;
  title?: unknown;
  rows?: unknown;
  cols?: unknown;
  recap?: unknown;
  active?: unknown;
  publishDate?: unknown;
}) {
  await ensureTable();
  const rawId = typeof input.id === "string" ? input.id.trim() : "";
  const id = rawId.toLowerCase().replace(/[^a-z0-9-_]/g, "-").replace(/-+/g, "-").replace(/^-|-$/g, "");
  if (!id || id.length > 64) {
    return { error: "Add a short board ID like grid-002.", status: 400 as const };
  }

  const num = Number(input.number);
  const number = Number.isInteger(num) && num > 0 ? num : 1;

  const title = typeof input.title === "string" ? input.title.trim() : "";
  if (!title || title.length > 80) {
    return { error: "Add a board title.", status: 400 as const };
  }

  const rows = Array.isArray(input.rows) ? parseRules(input.rows as GridRuleId[]) : null;
  const cols = Array.isArray(input.cols) ? parseRules(input.cols as GridRuleId[]) : null;
  if (!rows || !cols) {
    return { error: "Pick 3 valid rows and 3 valid columns.", status: 400 as const };
  }

  const recap = parseRecap(input.recap) ?? null;
  const publishDate = parsePublishDate(input.publishDate) ?? null;
  const today = new Date().toISOString().slice(0, 10);
  const isScheduledFuture = Boolean(publishDate && publishDate > today);

  // Never mark a future-dated board as immediately active
  const active = isScheduledFuture ? false : Boolean(input.active);
  if (active) {
    await sql(`update shuffle_grids set active = false where id <> $1`, [id]);
  }

  await sql(
    `insert into shuffle_grids (id, number, title, rows_json, cols_json, recap_json, active, publish_date)
     values ($1, $2, $3, $4::jsonb, $5::jsonb, $6::jsonb, $7, $8)
     on conflict (id) do update
     set number = excluded.number,
         title = excluded.title,
         rows_json = excluded.rows_json,
         cols_json = excluded.cols_json,
         recap_json = excluded.recap_json,
         active = excluded.active,
         publish_date = excluded.publish_date`,
    [id, number, title, JSON.stringify(rows), JSON.stringify(cols), recap ? JSON.stringify(recap) : null, active, publishDate],
  );

  return { boards: await listShuffleGrids() };
}

export async function setActiveShuffleGrid(id: string) {
  await ensureTable();
  const found = await sql<{ id: string }>(`select id from shuffle_grids where id = $1`, [id]);
  if (!found.length) {
    return { error: "That board isn’t here.", status: 404 as const };
  }
  await sql(`update shuffle_grids set active = (id = $1)`, [id]);
  return { boards: await listShuffleGrids() };
}

export async function deleteShuffleGrid(id: string) {
  await ensureTable();
  await sql(`delete from shuffle_grids where id = $1`, [id]);
  return { boards: await listShuffleGrids() };
}
