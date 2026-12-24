import { NextResponse } from "next/server";
import { sql } from "@/lib/db";

export const dynamic = "force-dynamic";

let tableReady: Promise<void> | null = null;
function ensureTable() {
  if (!tableReady) {
    tableReady = sql(
      `create table if not exists shuffle_grid_plays (
        id bigserial primary key,
        board_id text not null,
        score int not null,
        created_at timestamptz not null default now()
      )`,
    ).then(() => undefined);
  }
  return tableReady;
}

async function getStats(boardId: string) {
  await ensureTable();
  const rows = await sql<{ plays: string; avg_score: string | null }>(
    `select count(*)::text as plays,
            round(avg(score)::numeric, 1)::text as avg_score
     from shuffle_grid_plays
     where board_id = $1`,
    [boardId],
  );
  const plays = Number(rows[0]?.plays ?? 0);
  const average = plays > 0 && rows[0]?.avg_score ? Number(rows[0].avg_score) : null;
  return { plays, average };
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const boardId = (searchParams.get("boardId") ?? "").trim();
  if (!boardId || boardId.length > 64) {
    return NextResponse.json({ plays: 0, average: null }, { status: 400 });
  }
  try {
    const stats = await getStats(boardId);
    return NextResponse.json(stats);
  } catch {
    return NextResponse.json({ plays: 0, average: null }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as {
    boardId?: unknown;
    score?: unknown;
  } | null;

  const boardId = typeof body?.boardId === "string" ? body.boardId.trim() : "";
  const score = typeof body?.score === "number" ? Math.round(body.score) : NaN;

  if (!boardId || boardId.length > 64 || !Number.isInteger(score) || score < 0 || score > 9) {
    return NextResponse.json({ error: "Invalid stats payload." }, { status: 400 });
  }

  try {
    await ensureTable();
    await sql(
      `insert into shuffle_grid_plays (board_id, score) values ($1, $2)`,
      [boardId, score],
    );
    const stats = await getStats(boardId);
    return NextResponse.json(stats);
  } catch {
    return NextResponse.json({ error: "Could not save score." }, { status: 500 });
  }
}
