import type { Metadata } from "next";
import { EmbedLab } from "@/components/EmbedLab";
import { PlaylistStack } from "@/components/PlaylistStack";
import { PLAYLISTS } from "@/lib/content";

export const metadata: Metadata = {
  title: "Playlists",
  description: "Curated stacks with Spotify and Apple Music players, plus a box to test your own embed link.",
};

export default function PlaylistsPage() {
  return (
    <div className="page">
      <p className="kicker">Drawers</p>
      <h1 className="page-title">Playlists</h1>
      <p className="lede">
        Three stacks I actually want people to hear. The players are real Spotify and Apple Music embeds. The notes
        say when a public playlist and my margin notes are not the same xerox.
      </p>
      <PlaylistStack playlists={PLAYLISTS} />
      <div className="section-head">
        <h2>Your link</h2>
      </div>
      <EmbedLab />
    </div>
  );
}
