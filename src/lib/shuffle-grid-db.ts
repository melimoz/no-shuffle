import "server-only";
import { sql } from "./db";
import {
  GRID_RULES,
  STARTER_BOARD,
  type GridRuleId,
  type ShuffleGridBoard,
} from "./shuffle-grid";

export type StoredShuffleGrid = ShuffleGridBoard & {
  active: boolean;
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
  active: boolean | string | number;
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
        active boolean not null default false,
        created_at timestamptz not null default now()
      )`,
    ).then(() => undefined);
  }
  return tableReady;
}

function asBool(value: unknown) {
  return value === true || value === "t" || value === "true" || value === 1 || value === "1";
}

function parseRules(raw: GridRuleId[] | string): [GridRuleId, GridRuleId, GridRuleId] | null {
  const arr = typeof raw === "string" ? (JSON.parse(raw) as unknown) : raw;
  if (!Array.isArray(arr) || arr.length !== 3) return null;
  if (!arr.every((id) => typeof id === "string" && id in GRID_RULES)) return null;
  return [arr[0] as GridRuleId, arr[1] as GridRuleId, arr[2] as GridRuleId];
}

function fromRow(row: GridRow): StoredShuffleGrid | null {
  const rows = parseRules(row.rows_json);
  const cols = parseRules(row.cols_json);
  if (!rows || !cols) return null;
  const plays = Number(row.plays ?? 0);
  const average = plays > 0 && row.avg_score !== null && row.avg_score !== undefined ? Number(row.avg_score) : null;
  return {
    id: row.id,
    number: Number(row.number),
    title: row.title,
    rows,
    cols,
    active: asBool(row.active),
    plays,
    average,
    createdAt: row.created_at instanceof Date ? row.created_at.toISOString() : String(row.created_at),
  };
}

export async function listShuffleGrids(): Promise<StoredShuffleGrid[]> {
  await ensureTable();
  const rows = await sql<GridRow>(
    `select g.id, g.number, g.title, g.rows_json, g.cols_json, g.active, g.created_at,
            (select count(*)::int from shuffle_grid_plays p where p.board_id = g.id) as plays,
            (select round(avg(p.score)::numeric, 1)::text from shuffle_grid_plays p where p.board_id = g.id) as avg_score
     from shuffle_grids g
     order by g.active desc, g.number desc, g.created_at desc`,
  );
  return rows.map(fromRow).filter((item): item is StoredShuffleGrid => item !== null);
}

export async function getActiveShuffleGrid(): Promise<ShuffleGridBoard> {
  try {
    await ensureTable();
    const rows = await sql<GridRow>(
      `select id, number, title, rows_json, cols_json, active, created_at
       from shuffle_grids
       where active = true
       order by number desc, created_at desc
       limit 1`,
    );
    const active = rows[0] ? fromRow(rows[0]) : null;
    if (active) {
      return {
        id: active.id,
        number: active.number,
        title: active.title,
        rows: active.rows,
        cols: active.cols,
      };
    }
  } catch {
    // Fall back to starter board if DB is unavailable
  }
  return STARTER_BOARD;
}

export async function saveShuffleGrid(input: {
  id?: unknown;
  number?: unknown;
  title?: unknown;
  rows?: unknown;
  cols?: unknown;
  active?: unknown;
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

  const active = Boolean(input.active);
  if (active) {
    await sql(`update shuffle_grids set active = false where id <> $1`, [id]);
  }

  await sql(
    `insert into shuffle_grids (id, number, title, rows_json, cols_json, active)
     values ($1, $2, $3, $4::jsonb, $5::jsonb, $6)
     on conflict (id) do update
     set number = excluded.number,
         title = excluded.title,
         rows_json = excluded.rows_json,
         cols_json = excluded.cols_json,
         active = excluded.active`,
    [id, number, title, JSON.stringify(rows), JSON.stringify(cols), active],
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
