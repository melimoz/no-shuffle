import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import {
  BACKUP_FILENAME,
  BACKUP_TABLES,
  BackupError,
  exportBackup,
  restoreBackup,
  type BackupCounts,
} from "@/lib/backup";
import { rateLimited, rejectCrossSite, trustedAddress } from "@/lib/http";
import { readStudioCookie, sessionValid, studioPassword } from "@/lib/studio-auth";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const MAX_BYTES = 32_000_000;

const PUBLIC_PATHS = [
  "/",
  "/about",
  "/archive",
  "/listicles",
  "/playlists",
  "/reviews",
  "/rss.xml",
  "/song-of-the-day",
  "/submit",
  "/videos",
];

async function gate(request: Request) {
  if (!studioPassword()) {
    return NextResponse.json({ error: "Set STUDIO_PASSWORD in App Secrets before editing." }, { status: 503 });
  }
  if (rejectCrossSite(request)) {
    return NextResponse.json({ error: "Cross-site request refused." }, { status: 403 });
  }
  const ok = await sessionValid(readStudioCookie(request.headers.get("cookie")));
  if (!ok) return NextResponse.json({ error: "Sign in again." }, { status: 401 });
  return null;
}

function countsOf(counts: BackupCounts) {
  return Object.fromEntries(BACKUP_TABLES.map((table) => [table, counts[table]]));
}

function revalidatePublicPages() {
  revalidatePath("/", "layout");
  for (const path of PUBLIC_PATHS) revalidatePath(path);
}

async function readBody(request: Request) {
  const declared = Number(request.headers.get("content-length") ?? "");
  if (Number.isFinite(declared) && declared > MAX_BYTES) return { error: "That backup is too big.", status: 413 as const };
  if (!request.body) return { error: "That file is not a No Shuffle backup.", status: 400 as const };
  const reader = request.body.getReader();
  const parts: Uint8Array[] = [];
  let size = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > MAX_BYTES) {
      await reader.cancel().catch(() => undefined);
      return { error: "That backup is too big.", status: 413 as const };
    }
    parts.push(value);
  }
  const text = new TextDecoder().decode(Buffer.concat(parts));
  try {
    return { json: JSON.parse(text) as unknown };
  } catch {
    return { error: "That file is not JSON.", status: 400 as const };
  }
}

export async function GET(request: Request) {
  const denied = await gate(request);
  if (denied) return denied;
  if (rateLimited(`backup-get:${trustedAddress(request)}`, 20)) {
    return NextResponse.json({ error: "Too many backups. Give it a minute." }, { status: 429 });
  }
  try {
    const backup = await exportBackup();
    return new NextResponse(JSON.stringify(backup, null, 2), {
      headers: {
        "content-type": "application/json; charset=utf-8",
        "content-disposition": `attachment; filename="${BACKUP_FILENAME}"`,
        "cache-control": "no-store",
      },
    });
  } catch (error) {
    if (error instanceof BackupError) return NextResponse.json({ error: error.message }, { status: error.status });
    console.error("backup export failed");
    return NextResponse.json({ error: "Couldn’t build the backup." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const denied = await gate(request);
  if (denied) return denied;
  if (rateLimited(`backup-put:${trustedAddress(request)}`, 8)) {
    return NextResponse.json({ error: "Too many restores. Give it a minute." }, { status: 429 });
  }
  const body = await readBody(request);
  if ("error" in body) return NextResponse.json({ error: body.error }, { status: body.status });
  try {
    const counts = await restoreBackup(body.json);
    revalidatePublicPages();
    return NextResponse.json({ ok: true, counts: countsOf(counts) });
  } catch (error) {
    if (error instanceof BackupError) return NextResponse.json({ error: error.message }, { status: error.status });
    console.error("backup restore failed");
    return NextResponse.json({ error: "Couldn’t restore that backup." }, { status: 500 });
  }
}
