import type { Metadata } from "next";
import { cookies } from "next/headers";
import { StudioEditor, StudioLogin } from "@/components/StudioEditor";
import { STUDIO_COOKIE, sessionValid, studioPassword } from "@/lib/studio-auth";
import { listLyrics } from "@/lib/lyrics";
import { studioCatalog } from "@/lib/published";
import { listRecentComments } from "@/lib/comments";
import { listMixes, listNominations } from "@/lib/submissions";
import { listSubscribers } from "@/lib/subscribers";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Studio", robots: { index: false, follow: false } };

export default async function StudioPage() {
  if (!studioPassword()) {
    return (
      <div className="page studio-locked">
        <p className="kicker">Studio</p>
        <h1 className="page-title">Locked</h1>
        <p className="lede">
          Set STUDIO_PASSWORD in App Secrets before anything here can be edited. The public pages keep the writing
          that’s already on the site.
        </p>
      </div>
    );
  }
  const jar = await cookies();
  const signedIn = await sessionValid(jar.get(STUDIO_COOKIE)?.value);
  if (!signedIn) {
    return (
      <div className="page studio-locked">
        <p className="kicker">Studio</p>
        <h1 className="page-title">Studio</h1>
        <p className="lede">This is the desk. Site settings and page copy, reviews, today’s song, the lists, videos, About, the pinned photo, the lyric bank, the mailing list, reader comments, and submissions.</p>
        <StudioLogin />
      </div>
    );
  }
  const catalog = await studioCatalog();
  const editor = JSON.parse(JSON.stringify(catalog)) as typeof catalog;
  const [lyrics, subscribers, comments, nominations, mixes] = await Promise.all([
    listLyrics(),
    listSubscribers(),
    listRecentComments(),
    listNominations(null),
    listMixes(true),
  ]);
  return (
    <div className="page">
      <p className="kicker">Studio</p>
      <h1 className="page-title">The desk</h1>
      <StudioEditor catalog={editor} lyrics={lyrics} subscribers={subscribers} comments={comments} nominations={nominations} mixes={mixes} />
    </div>
  );
}
