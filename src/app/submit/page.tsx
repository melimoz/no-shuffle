import type { Metadata } from "next";
import { cookies } from "next/headers";
import { PageIntro } from "@/components/PageIntro";
import { SubmitHub } from "@/components/SubmitHub";
import { publishedPlaylists, publishedSiteSettings } from "@/lib/published";
import { SITE_EMAIL } from "@/lib/site";
import { listNominations } from "@/lib/submissions";
import { nominationTargetsFor } from "@/lib/submission-types";
import { isVoterId, VOTER_COOKIE } from "@/lib/voter";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Submit · Send Your Music to No Shuffle",
  description: "Nominate your favorite song, send new releases, share tour news, or give your indie music tips to No Shuffle for review and playlist consideration.",
  alternates: { canonical: "/submit" },
};

export default async function SubmitPage({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  const params = await searchParams;
  const jar = await cookies();
  const voter = jar.get(VOTER_COOKIE)?.value ?? null;
  const [settings, nominations, playlists] = await Promise.all([
    publishedSiteSettings(),
    listNominations(isVoterId(voter) ? voter : null),
    publishedPlaylists(),
  ]);
  const initialTab = params.tab === "mix" ? "mix" : params.tab === "artist" ? "artist" : "song";
  return (
    <div className="page">
      <PageIntro kicker={settings.submitKicker} title={settings.submitTitle} lede={settings.submitIntro} />
      <SubmitHub
        initialTab={initialTab}
        nominations={nominations}
        targets={nominationTargetsFor(playlists)}
        nominateHeading={settings.nominateHeading}
        nominateBlurb={settings.nominateBlurb}
        mixHeading={settings.mixHeading}
        mixBlurb={settings.mixBlurb}
        boardHeading={settings.nominationBoard}
      />
      <p className="sotd-nudge">
        For press, pitches, or anything that doesn&apos;t fit a form, email{" "}
        <a href={`mailto:${SITE_EMAIL}`}>{SITE_EMAIL}</a>.
      </p>
    </div>
  );
}
