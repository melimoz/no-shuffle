import { NextResponse } from "next/server";
import { isPostPhotoId, readSiteMedia } from "@/lib/site-media";

export const dynamic = "force-dynamic";

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const bytes = await readSiteMedia(id);
  if (!bytes) return new NextResponse(null, { status: 404 });
  return new NextResponse(Buffer.from(bytes), {
    headers: {
      "content-type": "image/jpeg",
      "cache-control": isPostPhotoId(id) ? "public, max-age=31536000, immutable" : "private, no-store",
      "x-content-type-options": "nosniff",
    },
  });
}
