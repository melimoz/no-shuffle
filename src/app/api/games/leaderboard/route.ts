import { NextResponse } from "next/server";
import {
  cleanPlayerName,
  getAllGamesQuickStats,
  getGameLeaderboard,
  isValidGameSlug,
  saveGameScore,
} from "@/lib/game-scores";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const summary = searchParams.get("summary");
    if (summary === "all") {
      const stats = await getAllGamesQuickStats();
      return NextResponse.json({ ok: true, stats });
    }

    const game = (searchParams.get("game") ?? "").trim();
    if (!isValidGameSlug(game)) {
      return NextResponse.json({ error: "Invalid game slug." }, { status: 400 });
    }

    const scopeParam = searchParams.get("scope");
    const scope = scopeParam === "today" ? "today" : "all";
    const limitParam = Number(searchParams.get("limit") ?? 10);
    const limit = Number.isFinite(limitParam) ? Math.min(Math.max(Math.round(limitParam), 1), 50) : 10;

    const scores = await getGameLeaderboard(game, { limit, scope });
    return NextResponse.json({ ok: true, game, scope, scores });
  } catch (err) {
    console.error("GET /api/games/leaderboard failed:", err);
    return NextResponse.json({ error: "Could not load leaderboard." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = (await request.json().catch(() => null)) as {
      game?: unknown;
      playerName?: unknown;
      score?: unknown;
      streak?: unknown;
    } | null;

    if (!body) {
      return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
    }

    const game = typeof body.game === "string" ? body.game.trim() : "";
    if (!isValidGameSlug(game)) {
      return NextResponse.json({ error: "Invalid game slug." }, { status: 400 });
    }

    const playerName = cleanPlayerName(body.playerName);
    if (!playerName) {
      return NextResponse.json({ error: "Enter a nickname (up to 20 characters)." }, { status: 400 });
    }

    const rawScore = Number(body.score);
    const rawStreak = Number(body.streak ?? 0);
    if (!Number.isFinite(rawScore) || rawScore < 0 || rawScore > 10000) {
      return NextResponse.json({ error: "Invalid score." }, { status: 400 });
    }
    if (!Number.isFinite(rawStreak) || rawStreak < 0 || rawStreak > 10000) {
      return NextResponse.json({ error: "Invalid streak." }, { status: 400 });
    }

    const saved = await saveGameScore({
      game,
      playerName,
      score: Math.round(rawScore),
      streak: Math.round(rawStreak),
    });

    const scores = await getGameLeaderboard(game, { limit: 10, scope: "all" });
    return NextResponse.json({ ok: true, saved, scores });
  } catch (err) {
    console.error("POST /api/games/leaderboard failed:", err);
    return NextResponse.json({ error: "Could not save score." }, { status: 500 });
  }
}
