import { randomBytes } from "node:crypto";
import { NextResponse } from "next/server";
import sharp from "sharp";
import { rateLimited, rejectCrossSite, trustedAddress } from "@/lib/http";
import { deleteSiteMedia, isMediaSlot, isStoredMediaId, listSiteMedia, saveSiteMedia } from "@/lib/site-media";
import { readStudioCookie, sessionValid, studioPassword } from "@/lib/studio-auth";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const MAX_BYTES = 8_000_000;

async function authorize(request: Request) {
  if (!studioPassword()) {
    return NextResponse.json({ error: "Set STUDIO_PASSWORD in App Secrets before editing." }, { status: 503 });
  }
  if (rejectCrossSite(request)) {
    return NextResponse.json({ error: "Cross-site request refused." }, { status: 403 });
  }
  const signedIn = await sessionValid(readStudioCookie(request.headers.get("cookie")));
  if (!signedIn) return NextResponse.json({ error: "Sign in again." }, { status: 401 });
  return null;
}

export async function GET(request: Request) {
  const denied = await authorize(request);
  if (denied) return denied;
  const items = await listSiteMedia();
  return NextResponse.json({ items });
}

export async function POST(request: Request) {
  const denied = await authorize(request);
  if (denied) return denied;
  const length = Number(request.headers.get("content-length") || 0);
  if (length > MAX_BYTES + 20_000) {
    return NextResponse.json({ error: "That file is too big. Use one under 8 MB." }, { status: 413 });
  }
  if (rateLimited(`media:${trustedAddress(request)}`, 8)) {
    return NextResponse.json({ error: "Too many uploads. Give it a minute." }, { status: 429 });
  }
  const form = await request.formData().catch(() => null);
  if (!form) return NextResponse.json({ error: "Choose an image file." }, { status: 400 });
  const slot = String(form.get("slot") ?? "");
  const isPostUpload = slot === "post-photo";
  if (!isMediaSlot(slot) && !isPostUpload) {
    return NextResponse.json({ error: "That photo slot is not on the site." }, { status: 400 });
  }
  const file = form.get("file");
  if (!(file instanceof File)) return NextResponse.json({ error: "Choose an image file." }, { status: 400 });
  if (file.size <= 0 || file.size > MAX_BYTES) {
    return NextResponse.json({ error: "That file is too big. Use one under 8 MB." }, { status: 413 });
  }
  const input = Buffer.from(await file.arrayBuffer());
  const edge = slot === "author-avatar" ? 512 : 1600;
  let output: Buffer;
  try {
    output = await sharp(input, { failOn: "error", limitInputPixels: 16_000_000, animated: false, pages: 1 })
      .rotate()
      .resize({ width: edge, height: edge, fit: "inside", withoutEnlargement: true })
      .jpeg({ quality: 82, mozjpeg: true })
      .toBuffer();
  } catch {
    return NextResponse.json({ error: "Use a JPEG, PNG, or WebP photo." }, { status: 400 });
  }
  if (output.length < 32 || output.length > 1_200_000) {
    return NextResponse.json({ error: "That photo is still too heavy after resizing." }, { status: 413 });
  }
  const id = isPostUpload ? `post-${randomBytes(6).toString("hex")}` : slot;
  await saveSiteMedia(id, output);
  return NextResponse.json({ ok: true, id, src: `/api/site-media/${id}` });
}

export async function DELETE(request: Request) {
  const denied = await authorize(request);
  if (denied) return denied;
  const payload = (await request.json().catch(() => null)) as { id?: unknown } | null;
  const id = typeof payload?.id === "string" ? payload.id.trim() : "";
  if (!isStoredMediaId(id)) {
    return NextResponse.json({ error: "That media ID isn’t valid." }, { status: 400 });
  }
  await deleteSiteMedia(id);
  return NextResponse.json({ ok: true, id });
}
