import { NextResponse } from "next/server";
import {
  deleteShuffleGrid,
  listShuffleGrids,
  saveShuffleGrid,
  setActiveShuffleGrid,
} from "@/lib/shuffle-grid-db";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const boards = await listShuffleGrids();
    return NextResponse.json({ boards });
  } catch {
    return NextResponse.json({ boards: [], error: "Could not load boards." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as {
    action?: unknown;
    id?: unknown;
    number?: unknown;
    title?: unknown;
    rows?: unknown;
    cols?: unknown;
    recap?: unknown;
    active?: unknown;
    publishDate?: unknown;
  } | null;

  if (!body) {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  try {
    if (body.action === "activate" && typeof body.id === "string") {
      const result = await setActiveShuffleGrid(body.id);
      if ("error" in result) {
        return NextResponse.json({ error: result.error }, { status: result.status });
      }
      return NextResponse.json(result);
    }

    if (body.action === "delete" && typeof body.id === "string") {
      const result = await deleteShuffleGrid(body.id);
      return NextResponse.json(result);
    }

    const result = await saveShuffleGrid({
      id: body.id,
      number: body.number,
      title: body.title,
      rows: body.rows,
      cols: body.cols,
      recap: body.recap,
      active: body.active,
      publishDate: body.publishDate,
    });
    if ("error" in result) {
      return NextResponse.json({ error: result.error }, { status: 400 });
    }
    return NextResponse.json(result);
  } catch {
    return NextResponse.json({ error: "Could not save board." }, { status: 500 });
  }
}
