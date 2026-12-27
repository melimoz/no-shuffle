import "server-only";
import { sql } from "./db";

export const GAME_SLUGS = [
  "cover-art",
  "lyric-match",
  "shuffle-grid",
  "odd-one-out",
  "timeline",
] as const;

export type GameSlug = (typeof GAME_SLUGS)[number];

export type GameScoreRow = {
  id: string;
  game: GameSlug;
  playerName: string;
  score: number;
  streak: number;
  createdAt: string;
};

export type GameQuickStats = {
  game: GameSlug;
  plays: number;
  topScore: number;
  topStreak: number;
  topPlayer: string | null;
};

const VALID_GAMES = new Set<string>(GAME_SLUGS);

export function isValidGameSlug(value: string): value is GameSlug {
  return VALID_GAMES.has(value);
}

const initCache = globalThis as unknown as { gameScoresReady?: Promise<void> };

export async function ensureGameScoresTable(): Promise<void> {
  initCache.gameScoresReady ??= (async () => {
    await sql(`
      create table if not exists game_scores (
        id bigserial primary key,
        game text not null,
        player_name text not null,
        score integer not null,
        streak integer not null default 0,
        created_at timestamptz not null default now()
      )
    `);
    await sql(`
      create index if not exists game_scores_game_score_idx
        on game_scores (game, score desc, streak desc, created_at desc)
    `);
  })().catch((err) => {
    initCache.gameScoresReady = undefined;
    throw err;
  });

  return initCache.gameScoresReady;
}

export function cleanPlayerName(raw: unknown): string {
  if (typeof raw !== "string") return "";
  return raw
    .replace(/[<>\u0000-\u001f]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 20);
}

export async function saveGameScore(input: {
  game: GameSlug;
  playerName: string;
  score: number;
  streak: number;
}): Promise<GameScoreRow> {
  await ensureGameScoresTable();
  const rows = await sql<{
    id: string;
    game: GameSlug;
    player_name: string;
    score: number;
    streak: number;
    created_at: string | Date;
  }>(
    `
      insert into game_scores (game, player_name, score, streak)
      values ($1, $2, $3, $4)
      returning id::text, game, player_name, score, streak, created_at
    `,
    [input.game, input.playerName, input.score, input.streak],
  );
  const row = rows[0];
  return {
    id: row.id,
    game: row.game,
    playerName: row.player_name,
    score: Number(row.score),
    streak: Number(row.streak),
    createdAt: new Date(row.created_at).toISOString(),
  };
}

export async function getGameLeaderboard(
  game: GameSlug,
  options?: { limit?: number; scope?: "all" | "today" },
): Promise<GameScoreRow[]> {
  await ensureGameScoresTable();
  const limit = Math.min(Math.max(options?.limit ?? 10, 1), 50);
  const todayOnly = options?.scope === "today";

  const rows = todayOnly
    ? await sql<{
        id: string;
        game: GameSlug;
        player_name: string;
        score: number;
        streak: number;
        created_at: string | Date;
      }>(
        `
          select id::text, game, player_name, score, streak, created_at
          from game_scores
          where game = $1
            and created_at >= date_trunc('day', now())
          order by score desc, streak desc, created_at asc
          limit $2
        `,
        [game, limit],
      )
    : await sql<{
        id: string;
        game: GameSlug;
        player_name: string;
        score: number;
        streak: number;
        created_at: string | Date;
      }>(
        `
          select id::text, game, player_name, score, streak, created_at
          from game_scores
          where game = $1
          order by score desc, streak desc, created_at asc
          limit $2
        `,
        [game, limit],
      );

  return rows.map((row) => ({
    id: row.id,
    game: row.game,
    playerName: row.player_name,
    score: Number(row.score),
    streak: Number(row.streak),
    createdAt: new Date(row.created_at).toISOString(),
  }));
}

export async function getAllGamesQuickStats(): Promise<GameQuickStats[]> {
  await ensureGameScoresTable();
  const rows = await sql<{
    game: string;
    plays: string | number;
    top_score: string | number | null;
    top_streak: string | number | null;
    top_player: string | null;
  }>(`
    select
      g.game,
      count(g.id)::int as plays,
      max(g.score)::int as top_score,
      max(g.streak)::int as top_streak,
      (
        select s2.player_name
        from game_scores s2
        where s2.game = g.game
        order by s2.score desc, s2.streak desc, s2.created_at asc
        limit 1
      ) as top_player
    from game_scores g
    group by g.game
  `);

  const byGame = new Map<string, GameQuickStats>();
  for (const row of rows) {
    if (!isValidGameSlug(row.game)) continue;
    byGame.set(row.game, {
      game: row.game,
      plays: Number(row.plays ?? 0),
      topScore: Number(row.top_score ?? 0),
      topStreak: Number(row.top_streak ?? 0),
      topPlayer: row.top_player ?? null,
    });
  }

  return GAME_SLUGS.map(
    (game) =>
      byGame.get(game) ?? {
        game,
        plays: 0,
        topScore: 0,
        topStreak: 0,
        topPlayer: null,
      },
  );
}

export async function listRecentGameScores(options?: {
  game?: GameSlug;
  limit?: number;
}): Promise<GameScoreRow[]> {
  await ensureGameScoresTable();
  const limit = Math.min(Math.max(options?.limit ?? 100, 1), 200);

  const rows = options?.game
    ? await sql<{
        id: string;
        game: GameSlug;
        player_name: string;
        score: number;
        streak: number;
        created_at: string | Date;
      }>(
        `
          select id::text, game, player_name, score, streak, created_at
          from game_scores
          where game = $1
          order by created_at desc
          limit $2
        `,
        [options.game, limit],
      )
    : await sql<{
        id: string;
        game: GameSlug;
        player_name: string;
        score: number;
        streak: number;
        created_at: string | Date;
      }>(
        `
          select id::text, game, player_name, score, streak, created_at
          from game_scores
          order by created_at desc
          limit $1
        `,
        [limit],
      );

  return rows.map((row) => ({
    id: row.id,
    game: row.game,
    playerName: row.player_name,
    score: Number(row.score),
    streak: Number(row.streak),
    createdAt: new Date(row.created_at).toISOString(),
  }));
}

export async function deleteGameScore(id: string): Promise<boolean> {
  await ensureGameScoresTable();
  const trimmed = id.trim();
  if (!/^\d+$/.test(trimmed)) return false;

  const rows = await sql<{ id: string }>(
    `
      delete from game_scores
      where id = $1::bigint
      returning id::text
    `,
    [trimmed],
  );
  return rows.length > 0;
}

export async function clearGameScores(game: GameSlug): Promise<number> {
  await ensureGameScoresTable();
  const rows = await sql<{ id: string }>(
    `
      delete from game_scores
      where game = $1
      returning id::text
    `,
    [game],
  );
  return rows.length;
}
